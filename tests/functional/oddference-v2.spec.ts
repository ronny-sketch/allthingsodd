import { test, expect } from '@playwright/test';
import { page as content } from '../content';

// /oddference/v2/ (2026-12-06, v3): a hidden comparison draft. Every string
// below is read from the content files, so rewording never holds the deploy.
const v2 = content('oddference-v2');
const fer = content('oddference');
const hub = content('oddference-speakers');
const speakers: any[] = hub.lineup.speakers;

test('the hidden ODDference v2 draft is noindex and shows its content', async ({ page }) => {
  await page.goto('/oddference/v2');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  await expect(page.locator('h1')).toHaveText(v2.hero.headline);
  await expect(page.getByText(v2.hero.support, { exact: true })).toBeVisible();
  await expect(page.locator('.oddfest-hero-cta a')).toHaveCount(1);

  const heading = v2.speakers.headline.replace('{count}', String(speakers.length));
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  const names = page.locator('.person-name');
  await expect(names).toHaveCount(speakers.length);
  for (const s of speakers) {
    await expect(names.filter({ hasText: s.title })).toBeVisible();
  }

  // Whoever is out of the lineup is out of the page. // copy-pin: Ronny, 2026-12-06, until he says otherwise
  await expect(page.getByText('Also confirmed')).toHaveCount(0);

  const cards = page.locator('#tickets [data-ticket-slug]');
  await expect(cards).toHaveCount(fer.tickets.length);
});

test('speakers based outside Finland come before the others', async ({ page }) => {
  await page.goto('/oddference/v2');
  const dom = await page.locator('.person-name').allTextContents();
  const abroad = new Set(speakers.filter((s) => s.abroad).map((s) => s.title));
  const flags = dom.map((n) => abroad.has(n.trim()));
  expect(flags.filter(Boolean)).toHaveLength(abroad.size);
  expect(flags.join()).toBe([...flags].sort((a, b) => Number(b) - Number(a)).join());
});

test('the sections run why, speakers, questions, venue, film, tickets, FAQ', async ({ page }) => {
  await page.goto('/oddference/v2');
  const tops = await page.evaluate(
    ([why, speakersHeading, questions, venue]) => {
      const h2 = (text: string) =>
        [...document.querySelectorAll('h2')].find((h) => h.textContent?.trim() === text);
      const y = (el: Element | null | undefined) =>
        el ? el.getBoundingClientRect().top + window.scrollY : -1;
      return [
        y(h2(why)),
        y(h2(speakersHeading)),
        y(h2(questions)),
        y(h2(venue)),
        y(document.querySelector('.aftermovie-feature')),
        y(document.querySelector('#tickets')),
        y(document.querySelector('#faq')),
      ];
    },
    [
      v2.why.headline,
      v2.speakers.headline.replace('{count}', String(speakers.length)),
      v2.questions.headline,
      v2.house.headline,
    ],
  );
  expect(tops.every((t) => t >= 0)).toBe(true);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test('the boss link is a mailto with no recipient and the written subject and body', async ({
  page,
}) => {
  await page.goto('/oddference/v2');
  const link = page.getByRole('link', { name: v2.tickets.bossLabel, exact: true });
  await expect(page.getByText(v2.tickets.bossLine)).toBeVisible();
  const href = (await link.getAttribute('href')) ?? '';
  expect(href.startsWith('mailto:?')).toBe(true);
  const q = new URLSearchParams(href.slice('mailto:?'.length));
  expect(q.get('subject')).toBe(v2.tickets.bossSubject);
  expect(q.get('body')).toBe(v2.tickets.bossBody);
});

test('v3 has no stats row, no speaker pairing lines and no room cards', async ({ page }) => {
  await page.goto('/oddference/v2');
  await expect(page.locator('.oddc-stat')).toHaveCount(0);
  await expect(page.getByText('Whose work is closest')).toHaveCount(0);
  for (const room of ['Glass Courtyard', 'The Cellar']) {
    await expect(page.getByRole('heading', { name: room, exact: true })).toHaveCount(0);
  }
});
