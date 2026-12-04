#!/usr/bin/env node
// Stops page copy creeping back into the Playwright specs.
//
// Copy lives in src/content/pages/*.json and src/content/site/global.json and an
// editor changes it straight on main. A spec that repeats a sentence as a string
// literal fails the day the sentence is reworded, and the deploy is held. Specs
// read copy through tests/content.ts instead.
//
// Flags a quoted literal (12+ characters, with a space) in tests/**/*.spec.ts when it
// equals a content value, or has 3+ words and sits inside one. Not flagged: the title
// of a test, and a line marked `// copy-pin: <reason>` (own line or the line above)
// where the wording itself is the rule.
//
//   node scripts/check-test-copy.mjs             scan the repo
//   node scripts/check-test-copy.mjs --self-test run the in-memory cases
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MIN = 12;
const FIX =
  'Read the wording from tests/content.ts (page(...) or site) so a reworded sentence cannot fail this test. ' +
  'If the wording itself is the rule, add `// copy-pin: <reason, with the decision or date>` on the line above.';

// ---- content values: every string of 12+ characters with its file and JSON path
function collect(files) {
  const values = [];
  const walk = (node, file, path) => {
    if (typeof node === 'string') {
      if (node.length >= MIN) values.push({ text: node, where: `${file} › ${path}` });
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, file, `${path}[${i}]`));
    else if (node && typeof node === 'object')
      for (const [k, v] of Object.entries(node)) walk(v, file, path ? `${path}.${k}` : k);
  };
  for (const [file, json] of files) walk(json, file, '');
  return values;
}

// ---- quoted string literals in a spec, skipping comments, regexes and ${} templates
function literals(src) {
  const out = [];
  const lineAt = (i) => src.slice(0, i).split('\n').length;
  let i = 0;
  let last = ''; // last significant character, to tell a regex from a division
  while (i < src.length) {
    const c = src[i];
    const next = src[i + 1];
    if (c === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && next === '*') {
      i = src.indexOf('*/', i + 2);
      i = i < 0 ? src.length : i + 2;
    } else if (c === '/' && (last === '' || '(,=:[!&|?{};'.includes(last))) {
      i++; // regex literal: skip to the closing slash
      for (let inClass = false; i < src.length && (inClass || src[i] !== '/'); i++) {
        if (src[i] === '\\') i++;
        else if (src[i] === '[') inClass = true;
        else if (src[i] === ']') inClass = false;
      }
      i++;
      last = ')';
    } else if (c === "'" || c === '"' || c === '`') {
      const start = i;
      let body = '';
      let plain = true;
      for (i++; i < src.length && src[i] !== c; i++) {
        if (src[i] === '\\') {
          i++;
          body += src[i] === 'n' ? ' ' : src[i];
        } else {
          if (c === '`' && src[i] === '$' && src[i + 1] === '{') plain = false;
          body += src[i];
        }
      }
      if (plain) out.push({ text: body, start, line: lineAt(start) });
      i++;
      last = c;
    } else {
      if (!/\s/.test(c)) last = c;
      i++;
    }
  }
  return out;
}

const TITLE = /\b(?:test|it)(?:\.\w+)*\(\s*(?:[^'"`]*,\s*)?$/;

function scan(values, file, src) {
  const lines = src.split('\n');
  const findings = [];
  let pins = 0;
  const hasPin = (l) => (/copy-pin:\s*(.*)$/.exec(l)?.[1].trim().length ?? 0) >= 10;
  const pinned = (n) => {
    // the literal's own line, or the nearest non-empty line above it
    if (hasPin(lines[n])) return true;
    let k = n - 1;
    while (k >= 0 && lines[k].trim() === '') k--;
    return k >= 0 && hasPin(lines[k]);
  };
  for (const line of lines) if (/copy-pin:/.test(line)) pins++;
  for (const lit of literals(src)) {
    const text = lit.text;
    if (text.length < MIN || !text.includes(' ')) continue;
    if (TITLE.test(src.slice(Math.max(0, lit.start - 200), lit.start))) continue;
    if (pinned(lit.line - 1)) continue;
    const words = text.trim().split(/\s+/).length;
    const hit =
      values.find((v) => v.text === text) ??
      (words >= 3 ? values.find((v) => v.text.includes(text)) : undefined);
    if (hit) findings.push({ file, line: lit.line, text, where: hit.where });
  }
  return { findings, pins };
}

function selfTest() {
  const values = collect([
    ['p.json', { a: { headline: 'The Creative Advantage for everyone', note: 'Short one' } }],
  ]);
  const run = (src) => scan(values, 't.spec.ts', src);
  const cases = [
    ['exact match is flagged', `await x.toHaveText('The Creative Advantage for everyone');`, 1],
    ['3-word substring is flagged', `await x.toContainText("Creative Advantage for");`, 1],
    ['2-word substring is not flagged', `await x.toContainText('Creative Advantage');`, 0],
    [
      'test title is not flagged',
      `test('The Creative Advantage for everyone', async () => {});`,
      0,
    ],
    [
      'describe title is not flagged',
      `test.describe('The Creative Advantage for everyone', () => {});`,
      0,
    ],
    [
      'copy-pin with a reason is allowed',
      `// copy-pin: Aki approved this line on 3.12.2026\nawait x.toHaveText('The Creative Advantage for everyone');`,
      0,
    ],
    [
      'copy-pin without a reason is still flagged',
      `// copy-pin: yes\nawait x.toHaveText('The Creative Advantage for everyone');`,
      1,
    ],
    [
      'copy-pin two lines up is not enough',
      `// copy-pin: Aki approved this line on 3.12.2026\nconst a = 1;\nawait x.toHaveText('The Creative Advantage for everyone');`,
      1,
    ],
    [
      'a template with ${} is not flagged',
      'await x.toHaveText(`The Creative Advantage for ${n}`);',
      0,
    ],
    ['a literal in a comment is not flagged', `// the Creative Advantage for everyone`, 0],
    [
      'a regex is skipped, not misread as a string',
      `expect(a).toMatch(/it's the Creative Advantage for everyone/);`,
      0,
    ],
  ];
  for (const [name, src, want] of cases) {
    const got = run(src).findings.length;
    if (got !== want) {
      console.error(`FAIL: ${name} (expected ${want} finding(s), got ${got})`);
      process.exit(1);
    }
  }
  console.log('check-test-copy self-test: all cases pass');
}

function specs(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return specs(p);
    return p.endsWith('.spec.ts') ? [p] : [];
  });
}

if (process.argv[2] === '--self-test') {
  selfTest();
} else {
  const contentFiles = [
    ...readdirSync('src/content/pages')
      .filter((f) => f.endsWith('.json'))
      .map((f) => `src/content/pages/${f}`),
    'src/content/site/global.json',
  ].map((f) => [f, JSON.parse(readFileSync(f, 'utf8'))]);
  const values = collect(contentFiles);
  let pins = 0;
  const findings = [];
  for (const file of specs('tests')) {
    const r = scan(values, file, readFileSync(file, 'utf8'));
    pins += r.pins;
    findings.push(...r.findings);
  }
  if (findings.length) {
    for (const f of findings) console.log(`${f.file}:${f.line}  "${f.text}"  ← ${f.where}`);
    console.log(`\n${findings.length} test literal(s) repeat page copy. ${FIX}`);
    process.exit(1);
  }
  console.log(`check-test-copy: OK, no copy repeated in tests (${pins} copy-pin marker(s))`);
}
