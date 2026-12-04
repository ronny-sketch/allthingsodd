// Page copy for specs. The copy lives in src/content and an editor changes it
// straight on main, so a spec that repeats a sentence fails the day it is
// reworded and holds the deploy. Read the wording from here instead; keep a
// literal only where the wording itself is the rule, marked `// copy-pin: <reason>`
// (scripts/check-test-copy.mjs enforces that).
import { readFileSync } from 'node:fs';

const read = (url: URL) => JSON.parse(readFileSync(url, 'utf8'));

// Resolved from this file, so it works from any directory.
export const page = (slug: string): any =>
  read(new URL(`../src/content/pages/${slug}.json`, import.meta.url));
export const site: any = read(new URL('../src/content/site/global.json', import.meta.url));

// Astro escapes & < > " in text and writes ' as &#39;. For specs that read raw HTML.
export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
