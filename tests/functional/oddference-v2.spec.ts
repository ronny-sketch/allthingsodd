import { test, expect } from '@playwright/test';
import { page as content } from '../content';

// /oddference/v2/ (2026-12-06): a hidden comparison draft. Every string below
// is read from the content files, so rewording never holds the deploy.
const v2 = content('oddference-v2');
const fer = content('oddference');
const hub = content('oddference-speakers');

test('the hidden ODDference v2 draft is noindex and shows its content', async ({ page }) => {
  await page.goto('/oddference/v2');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
  await expect(page.locator('h1')).toHaveText(fer.title);

  for (const room of v2.house.rooms) {
    await expect(page.getByRole('heading', { name: room.title, exact: true })).toBeVisible();
  }
  for (const s of hub.lineup.speakers) {
    await expect(page.locator('.person-name', { hasText: s.title })).toBeVisible();
  }
  for (const p of v2.people.also) {
    await expect(page.getByText(p.name).first()).toBeVisible();
  }

  const cards = page.locator('#tickets [data-ticket-slug]');
  await expect(cards).toHaveCount(fer.tickets.length);
});
