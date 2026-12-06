import { test, expect } from '@playwright/test';
import { page as content } from '../content';

// /oddference/v2/ (2026-12-06): a hidden comparison draft. Every string below
// is read from the content files, so rewording never holds the deploy.
const v2 = content('oddference-v2');
const fer = content('oddference');
const hub = content('oddference-speakers');
const speakers: any[] = hub.lineup.speakers;
const abroad = speakers.filter((s) => s.abroad).length;

test('the hidden ODDference v2 draft is noindex and shows its content', async ({ page }) => {
  await page.goto('/oddference/v2');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  await expect(page.locator('h1')).toHaveText(fer.title);

  for (const room of v2.house.rooms) {
    await expect(page.getByRole('heading', { name: room.title, exact: true })).toBeVisible();
  }
  const names = page.locator('.person-name');
  await expect(names).toHaveCount(speakers.length);
  for (const s of speakers) {
    await expect(names.filter({ hasText: s.title })).toBeVisible();
  }

  const stats = page.locator('.oddc-stat');
  await expect(stats).toHaveCount(3);
  await expect(stats.nth(0).locator('.oddc-stat-value')).toHaveText(String(speakers.length));
  await expect(stats.nth(0).locator('.oddc-stat-label')).toHaveText(v2.stats.speakers);
  await expect(stats.nth(1).locator('.oddc-stat-value')).toHaveText(String(abroad));
  await expect(stats.nth(1).locator('.oddc-stat-label')).toHaveText(v2.stats.abroad);
  await expect(stats.nth(2).locator('.oddc-stat-label')).toHaveText(v2.stats.days);

  // Whoever is out of the lineup is out of the page. // copy-pin: Ronny, 2026-12-06, until he says otherwise
  await expect(page.getByText('Also confirmed')).toHaveCount(0);

  const cards = page.locator('#tickets [data-ticket-slug]');
  await expect(cards).toHaveCount(fer.tickets.length);
});

test('each question lists only people who are on the lineup', () => {
  const titles = speakers.map((s) => s.title);
  expect(v2.questions.lineup).toHaveLength(fer.reasons.length);
  for (const line of v2.questions.lineup as string[]) {
    for (const name of line.split(', ')) expect(titles).toContain(name);
  }
});

test('the questions show their lineup line and the film comes before them', async ({ page }) => {
  await page.goto('/oddference/v2');
  const items = page.locator('.oddc-questions li');
  await expect(items).toHaveCount(fer.reasons.length);
  for (const [i, line] of (v2.questions.lineup as string[]).entries()) {
    await expect(items.nth(i)).toContainText(`${v2.questions.lineupLabel} ${line}.`);
  }
  const order = await page.evaluate(() => {
    const house = document.querySelector('.oddc-credit');
    const film = document.querySelector('.aftermovie-feature');
    const questions = document.querySelector('.oddc-questions');
    const tickets = document.querySelector('#tickets');
    if (!house || !film || !questions || !tickets) return null;
    const before = (a: Element, b: Element) =>
      !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return {
      houseBeforeFilm: before(house, film),
      filmBeforeQuestions: before(film, questions),
      questionsBeforeTickets: before(questions, tickets),
    };
  });
  expect(order).toEqual({
    houseBeforeFilm: true,
    filmBeforeQuestions: true,
    questionsBeforeTickets: true,
  });
});
