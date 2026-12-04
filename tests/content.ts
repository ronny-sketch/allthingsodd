// Page copy for specs. The copy lives in src/content and an editor changes it
// straight on main, so a spec that repeats a sentence fails the day it is
// reworded and holds the deploy. Read the wording from here instead; keep a
// literal only where the wording itself is the rule, marked `// copy-pin: <reason>`
// (scripts/check-test-copy.mjs enforces that).
import { readFileSync } from 'node:fs';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

// Playwright runs from the repo root.
export const page = (slug: string): any => read(`src/content/pages/${slug}.json`);
export const site: any = read('src/content/site/global.json');

// Astro escapes & < > " in text and writes ' as &#39;. For specs that read raw HTML.
export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
