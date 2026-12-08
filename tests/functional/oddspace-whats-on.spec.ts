import { test, expect } from '@playwright/test';
import { page as content } from '../content';

// /oddspace "What's on" (rebuilt 2026-12-08): one grouped Upcoming list, Past
// folded into a closed <details>, a room label per row, and a photo wall
// whose tiles can carry an event · month · credit caption. Which groups exist
// depends on today's date (a build files rows by the day it runs), so this
// asserts the structure, never a particular month.

const space = content('oddspace');
const captioned = space.gallery.photos.filter((p: any) => p.caption);
const withRoom = space.events.items.filter((e: any) => e.room);

test('what is on: grouped upcoming list, rows carry a room, Past is collapsed', async ({
  page,
}) => {
  await page.goto('/oddspace');
  const list = page.locator('.odds-events-list');
  await expect(list).toBeVisible();

  // A real heading per group, at least one group, and no old two-table markup.
  const headings = list.locator('.odds-events-heading');
  expect(await headings.count()).toBeGreaterThan(0);
  await expect(page.locator('.odds-events-table')).toHaveCount(0);
  for (const text of await headings.allTextContents()) {
    expect(text, 'a group heading').toMatch(/^(On now|Every week|[A-Z][a-z]+ 20\d\d)$/);
  }

  // The room label shows on a row that has one.
  expect(withRoom.length).toBeGreaterThan(0);
  const rooms = await list.locator('.odds-events-group .ev-room').allTextContents();
  expect(rooms.length).toBeGreaterThan(0);
  for (const r of rooms) expect(withRoom.map((e: any) => e.room)).toContain(r);

  // Past: native <details>, closed until opened, count in the summary.
  const past = list.locator('details.odds-events-past');
  await expect(past).toHaveCount(1);
  await expect(past).not.toHaveAttribute('open', '');
  const summary = past.locator('summary');
  await expect(summary).toHaveText(/^Past events \(\d+\)$/);
  await expect(past.locator('.ev-row').first()).toBeHidden();
  await summary.click();
  await expect(past.locator('.ev-row').first()).toBeVisible();
  await expect(past.locator('.ev-room')).toHaveCount(0);
});

test('the photo wall shows captions on captioned photos only', async ({ page }) => {
  await page.goto('/oddspace');
  const caps = page.locator('.photo-wall figcaption');
  await expect(caps).toHaveCount(captioned.length);
  await expect(caps.first()).toHaveText(captioned[0].caption);
  // A photo with no caption stays a bare tile.
  const bare = space.gallery.photos.length - captioned.length;
  await expect(page.locator('.photo-wall .pw-tile:not(:has(figcaption))')).toHaveCount(bare);
});
