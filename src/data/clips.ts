import { playlists } from "./videos.json";

// To show only a part of a video (for example the part where Julie appears), add a line with its
// YouTube ID (the value after v= in the address), a start time and an end time. Both are optional.
//
//     "TgGc8re-kEk": { start: "1:30", end: "12:45" },
//
// The player of the site starts and stops at these times. The link to YouTube opens the video at the
// start time, but YouTube cannot stop it at the end time.
const clips: Record<string, { start?: string; end?: string }> = {
    "iVKwFR92aEs": { start: "1:21:05", end: "1:38:07" },
    "2BlOb_o2xWw": { start: "35:00", end: "1:00:40" },
};

const knownVideos = new Set(playlists.flatMap(({ videos }) => videos.map(({ id }) => id)));
for (const id of Object.keys(clips)) {
    if (!knownVideos.has(id)) console.warn(`src/data/clips.ts: no video of the site has the ID "${id}"`);
}

// Start and end in seconds, as the YouTube player expects them.
export function clipOf(videoId: string): { start?: number; end?: number } | undefined {
    const clip = clips[videoId];
    if (!clip) return undefined;
    const [start, end] = [clip.start, clip.end].map((time) => (time ? toSeconds(time, videoId) : undefined));
    if (end !== undefined && end <= (start ?? 0)) {
        throw new Error(`src/data/clips.ts: the end of video ${videoId} must come after its start`);
    }
    return { start, end };
}

function toSeconds(time: string, videoId: string): number {
    if (!/^(\d+:[0-5]?\d|\d+):[0-5]\d$/.test(time)) {
        throw new Error(`src/data/clips.ts: video ${videoId}: "${time}" is not minutes:seconds or hours:minutes:seconds`);
    }
    return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}
