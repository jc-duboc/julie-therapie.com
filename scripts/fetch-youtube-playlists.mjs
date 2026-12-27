#!/usr/bin/env node
/**
 * Refresh the data of the Videos page from the YouTube channel.
 *
 *   1. Scrape the channel's /playlists page to list every public playlist (title + ID).
 *   2. Merge that list with the manual settings in src/data/playlists.yml (order, slug, translated
 *      title and description, `hidden: true`, videos from other channels).
 *   3. Fetch the RSS feed of each kept playlist and write everything to src/data/videos.json.
 *   4. Download the thumbnails to public/res/img/videos/, so that visitors send no request to Google.
 *
 * Run it on a personal computer before publishing (npm run videos), then commit the result: YouTube
 * sometimes refuses requests from servers such as GitHub's. Whatever it refuses is taken from the existing videos.json.
 *
 * Knobs (env vars):
 *   YT_CHANNEL_ID       Override the channel ID (default: Julie's channel)
 *   YT_SKIP_DISCOVERY=1 Skip channel scraping (use the known playlists only)
 *
 * Channel discovery is the deliberately-fragile path the user chose over the
 * YouTube Data API: it parses `ytInitialData` JSON embedded in the channel
 * HTML. If YouTube changes that structure, discovery fails with a warning and the
 * known playlists keep working. To recover: add the playlist to playlists.yml,
 * or update extractPlaylistsFromHtml below.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const PLAYLISTS_FILE = new URL("../src/data/playlists.yml", import.meta.url);
const VIDEOS_FILE = new URL("../src/data/videos.json", import.meta.url);
const THUMBNAILS_DIR = new URL("../public/res/img/videos/", import.meta.url);
const LOCALES = ["fr", "en", "es"];

const DEFAULT_CHANNEL_ID = "UCyU1pMTkUbKs0dfjNg8aGjg";
const CHANNEL_ID = process.env.YT_CHANNEL_ID || DEFAULT_CHANNEL_ID;
const SKIP_DISCOVERY = process.env.YT_SKIP_DISCOVERY === "1";

const FEED_URL = (pid) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${pid}`;
const CHANNEL_URL = (cid) => `https://www.youtube.com/channel/${cid}/playlists`;

// Consent + locale cookies that make YouTube serve the public HTML instead of
// redirecting to the EU consent wall.
const CHANNEL_FETCH_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
    "Cookie": "CONSENT=YES+1; SOCS=CAI",
};

const log = (...m) => console.error(...m);
const warn = (message) => log(`! ${message}`);

// ---------------------------------------------------------------------------
// Channel scraping
// ---------------------------------------------------------------------------

async function discoverPlaylistsFromChannel(channelId) {
    const res = await fetch(CHANNEL_URL(channelId), {
        headers: CHANNEL_FETCH_HEADERS,
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${CHANNEL_URL(channelId)}`);
    const finalUrl = res.url || "";
    if (finalUrl.includes("consent.youtube.com")) {
        throw new Error(`Redirected to consent wall: ${finalUrl}`);
    }
    const html = await res.text();
    return extractPlaylistsFromHtml(html);
}

/**
 * Extract { id, title } pairs from the channel HTML.
 *
 * YouTube's channel page embeds `ytInitialData` JSON in a <script> tag. Each
 * playlist tile is a `lockupViewModel` with:
 *   "contentId": "PL..."
 *   "contentType": "LOCKUP_CONTENT_TYPE_PLAYLIST"
 *   "metadata": {"lockupMetadataViewModel": {"title": {"content": "Playlist Title"}}}
 *
 * We split on `"lockupViewModel":` and pattern-match inside each chunk -- robust
 * to small DOM tweaks since we don't depend on tree shape, just nearby JSON keys.
 */
function extractPlaylistsFromHtml(html) {
    const out = [];
    const seen = new Set();
    const chunks = html.split('"lockupViewModel":');
    for (let i = 1; i < chunks.length; i++) {
        const c = chunks[i].slice(0, 8000);
        const idM = c.match(/"contentId":"(PL[A-Za-z0-9_-]{16,40})"[\s\S]{0,200}?"contentType":"LOCKUP_CONTENT_TYPE_PLAYLIST"/);
        if (!idM) continue;
        if (seen.has(idM[1])) continue;
        seen.add(idM[1]);
        const titleM = c.match(/"metadata":\{"lockupMetadataViewModel":\{"title":\{"content":"([^"]+)"/);
        out.push({ id: idM[1], title: titleM ? decodeJsonString(titleM[1]) : `Playlist ${idM[1]}` });
    }
    return out;
}

function decodeJsonString(s) {
    return s
        .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/\\n/g, "\n")
        .replace(/\\t/g, "\t")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
}

// ---------------------------------------------------------------------------
// Merge logic: playlists of playlists.yml come first, in their order; other
// playlists follow with a slug derived from their title.
// ---------------------------------------------------------------------------

function mergePlaylists(manual, discovered) {
    const usedSlugs = new Set(manual.map((p) => p.slug));
    const manualIds = new Set(manual.map((p) => p.id));
    const others = discovered
        .filter((p) => !manualIds.has(p.id))
        .map((p) => ({ id: p.id, slug: p.slug ?? uniqueSlug(slugify(p.title), usedSlugs), title: localized(p.title) }));
    return [...manual, ...others].filter((p) => !p.hidden);
}

// Titles that come from YouTube exist in one language only.
function localized(title) {
    return typeof title === "string" ? Object.fromEntries(LOCALES.map((locale) => [locale, title])) : title;
}

function slugify(s) {
    const cleaned = String(s || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return cleaned || "playlist";
}

function uniqueSlug(base, used) {
    if (!used.has(base)) {
        used.add(base);
        return base;
    }
    let i = 2;
    while (used.has(`${base}-${i}`)) i++;
    const out = `${base}-${i}`;
    used.add(out);
    return out;
}

// ---------------------------------------------------------------------------
// Per-playlist RSS feed
// ---------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// YouTube sometimes answers HTTP 404 on feeds/videos.xml even for public playlists.
// Retry a few times with backoff; after that, the caller falls back to the videos
// already in videos.json.
const FEED_RETRIES = 3;

async function fetchFeed(playlistId) {
    let lastErr;
    for (let attempt = 1; attempt <= FEED_RETRIES; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20_000);
        try {
            const res = await fetch(FEED_URL(playlistId), {
                headers: CHANNEL_FETCH_HEADERS,
                signal: controller.signal,
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.text();
        } catch (e) {
            lastErr = e;
            if (attempt < FEED_RETRIES) await sleep(attempt * 2000 + Math.random() * 500);
        } finally {
            clearTimeout(timer);
        }
    }
    throw lastErr;
}

function parseFeed(xml) {
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
        .map(([, entry]) => ({
            id: extract(entry, "yt:videoId"),
            title: extract(entry, "title"),
            date: extract(entry, "published").slice(0, 10),
            description: firstParagraph(extract(entry, "media:description")),
            thumbnail: extractAttr(entry, "media:thumbnail", "url"),
        }))
        .filter(({ id, title, date }) => /^[\w-]{11}$/.test(id) && title && !Number.isNaN(Date.parse(date)))
        .sort((a, b) => b.date.localeCompare(a.date));
}

function extract(entryXml, tag) {
    const re = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`);
    const m = entryXml.match(re);
    return m ? decodeXmlEntities(m[1].trim()) : "";
}

function extractAttr(entryXml, tag, attr) {
    const re = new RegExp(`<${tag}\\b[^>]*\\b${attr}="([^"]*)"[^>]*\\/?>`);
    const m = entryXml.match(re);
    return m ? decodeXmlEntities(m[1]) : "";
}

function decodeXmlEntities(s) {
    return s
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
        .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/&amp;/g, "&");
}

function firstParagraph(s, maxChars = 240) {
    const text = s.replace(/\r/g, "").trim().split(/\n\s*\n/)[0].split(/\s+/).join(" ");
    return text.length > maxChars ? text.slice(0, maxChars - 1).trimEnd() + "…" : text;
}

// Adds the videos listed in playlists.yml, which come from other channels.
async function addVideos(videos, added) {
    const others = videos.filter(({ id }) => !added.some((video) => video.id === id));
    for (const { id, title, date, description = "" } of added) {
        const thumbnail = await saveThumbnail(id, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
        others.push({ id, title, date, description, thumbnail });
    }
    return others.sort((a, b) => b.date.localeCompare(a.date));
}

// Returns the address of the local copy, or null when there is none.
async function saveThumbnail(videoId, url) {
    const file = new URL(`${videoId}.jpg`, THUMBNAILS_DIR);
    if (!existsSync(file)) {
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        } catch (e) {
            warn(`thumbnail of video ${videoId}: ${e.message}`);
            return null;
        }
    }
    return `/res/img/videos/${videoId}.jpg`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
    mkdirSync(THUMBNAILS_DIR, { recursive: true });
    const manual = parse(readFileSync(PLAYLISTS_FILE, "utf8"));
    const known = existsSync(VIDEOS_FILE) ? JSON.parse(readFileSync(VIDEOS_FILE, "utf8")).playlists : [];

    let discovered = known;
    if (!SKIP_DISCOVERY) {
        try {
            const found = await discoverPlaylistsFromChannel(CHANNEL_ID);
            if (!found.length) throw new Error("no playlist found in the page");
            discovered = found;
        } catch (e) {
            warn(`playlist discovery failed (${e.message}): using the known playlists`);
        }
    }

    const results = await Promise.all(
        mergePlaylists(manual, discovered).map(async ({ id, slug, title, description = null, videos: added = [] }) => {
            let videos;
            try {
                videos = parseFeed(await fetchFeed(id));
                if (!videos.length) throw new Error("empty feed");
                for (const video of videos) video.thumbnail = await saveThumbnail(video.id, video.thumbnail);
            } catch (e) {
                videos = known.find((p) => p.id === id)?.videos;
                warn(`playlist ${slug}: ${e.message}: ${videos ? "using the known videos" : "left out"}`);
            }
            if (videos && added.length) videos = await addVideos(videos, added);
            return { id, slug, title, description, videos };
        }),
    );
    const playlists = results.filter((p) => p.videos);

    if (!playlists.length) throw new Error("no playlist has any video");
    writeFileSync(VIDEOS_FILE, JSON.stringify({ playlists }, null, 4) + "\n");
    log(playlists.map((p) => `${p.slug}: ${p.videos.length} video(s)`).join("\n"));
}

main().catch((e) => {
    log(e);
    process.exit(1);
});
