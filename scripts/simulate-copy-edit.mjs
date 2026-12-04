#!/usr/bin/env node
// Simulates an editor rewriting the copy on every page at once.
//
// Rewrites src/content/pages/*.json and src/content/site/global.json IN PLACE:
// every multi-word piece of prose gets its word order reversed. Names, dates,
// prices, figures, addresses and enum-like values are left alone, so what
// changes is wording only: the kind of edit that should never stop a deploy.
//
// Use on a throwaway branch, never on main:
//   node scripts/simulate-copy-edit.mjs, commit, open a draft PR, close it after
// The content tier must stay green. A test that goes red depends on wording:
// make it read the wording from the content file (tests/content.ts), or, if
// the wording itself is the rule, mark it `copy-pin: <reason>`.
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

if (execSync('git rev-parse --abbrev-ref HEAD').toString().trim() === 'main') {
  console.error('Refusing to run on main: this scrambles the copy. Use a throwaway branch.');
  process.exit(1);
}

// Facts, names and values. Changing these is not a copy edit.
const NOT_PROSE = new Set(
  (
    'name status date year when time doors where address value price priceNote priceLabel ' +
    'ratesNote amount srValue type kind category tag role outlet organisation funder partner ' +
    'speakers signature attribution credit usageNote footerAddress footerTag lastUpdated ' +
    'y2025 y2026 meta metaFlag flag badge from place eventTypes projectTypes purpose'
  ).split(' '),
);

let changed = 0;
const rewrite = (text) =>
  text
    .split('\n')
    .map((line) => line.split(' ').reverse().join(' '))
    .join('\n');

function walk(node, key) {
  if (Array.isArray(node)) return node.map((item) => walk(item, key));
  if (node && typeof node === 'object')
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, k)]));
  if (typeof node !== 'string' || NOT_PROSE.has(key)) return node;
  // One word, a path, a link, or markup whose attributes must stay in order.
  if (!node.trim().includes(' ') || /^(https?:|mailto:|tel:|\/|#)|<|\]\(/.test(node)) return node;
  changed += 1;
  return rewrite(node);
}

const files = [
  ...readdirSync('src/content/pages')
    .filter((f) => f.endsWith('.json'))
    .map((f) => `src/content/pages/${f}`),
  'src/content/site/global.json',
];
for (const file of files) {
  const before = readFileSync(file, 'utf8');
  writeFileSync(file, JSON.stringify(walk(JSON.parse(before)), null, 2) + '\n');
}
console.log(`Rewrote ${changed} pieces of copy in ${files.length} files.`);
