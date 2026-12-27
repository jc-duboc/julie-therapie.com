#!/usr/bin/env node
/**
 * Stops the build when a French page changed and its translations did not follow.
 *
 * Each EN and ES page stores a fingerprint of the French page it translates (`source:` in its header).
 *
 *   node scripts/check-translations.mjs                          Report outdated translations
 *   node scripts/check-translations.mjs --accept booking home    Record that these pages are translated
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const PAGES = new URL("../src/content/pages/", import.meta.url);
const accepted = process.argv.slice(2).filter((argument) => argument !== "--accept");
const pages = readdirSync(new URL("fr/", PAGES)).filter((name) => name.endsWith(".mdx")).map((name) => name.slice(0, -4));
const outdated = new Set();

const unknown = accepted.filter((page) => !pages.includes(page));
if (unknown.length) {
    console.error(`Unknown page: ${unknown.join(", ")}. Known pages: ${pages.join(", ")}`);
    process.exit(1);
}

for (const page of pages) {
    const fingerprint = createHash("sha256").update(read(new URL(`fr/${page}.mdx`, PAGES))).digest("hex").slice(0, 8);
    for (const locale of ["en", "es"]) {
        const file = new URL(`${locale}/${page}.mdx`, PAGES);
        const text = existsSync(file) ? read(file) : "";
        if (text.includes(`\nsource: "${fingerprint}"\n`)) continue;
        if (text && accepted.includes(page)) {
            const header = text.replace(/\nsource: ".*"(?=\n)/, "");
            writeFileSync(file, header.replace(/\n---\n/, `\nsource: "${fingerprint}"\n---\n`));
            console.log(`Accepted: ${locale}/${page}`);
        } else {
            console.error(`${text ? "Outdated" : "Missing"} translation: src/content/pages/${locale}/${page}.mdx`);
            outdated.add(page);
        }
    }
}

if (outdated.size) {
    console.error("\nApply the change made to the French page in English and Spanish, then run:");
    console.error(`  npm run translations:accept ${[...outdated].join(" ")}`);
    process.exit(1);
}

// Git on Windows can change line endings: they must not change the fingerprint.
function read(file) {
    return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}
