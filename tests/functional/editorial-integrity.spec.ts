import { test, expect } from '@playwright/test';

// Guards the specific editorial facts that drifted between merged branches
// and shipped to production anyway, because nothing compared the rendered
// page to the copy that was approved for it.
//
// Every assertion here corresponds to a real defect found live on
// main @ 3a656fe during the 2026-09-03 final integration pass — none of them
// is a hypothetical. See docs/FINAL_IMPLEMENTATION_MATRIX_2026-09-03.md.

test('home tells the story in the order the copy master specifies', async ({ page }) => {
  await page.goto('/');

  // Source order, not merely "the section exists somewhere" — the two are
  // exactly what a visual snapshot cannot tell apart once a section moves.
  const order = await page.evaluate(() => {
    const html = document.documentElement.innerHTML;
    return {
      whyOdd: html.indexOf('Why ODD'),
      whatWeDo: html.indexOf('What we do'),
      proof: html.indexOf('home-proof'),
      audience: html.indexOf('Who ODD is for'),
      featuredIn: html.indexOf('Featured in'),
      workWithOdd: html.indexOf('wwo-band'),
      video: html.indexOf('video-and-pictures'),
      participate: html.indexOf('Ways to take part'),
    };
  });

  for (const [name, index] of Object.entries(order)) {
    expect(index, `home section "${name}" is missing`).toBeGreaterThan(-1);
  }

  // 2026-11-18: the audience/product pathways now come before "Why ODD".
  // The hero already states the purpose; visitors should first learn whom
  // ODD serves and what it does, then encounter the deeper mission.
  // Keep the Work with ODD band immediately below the programme cards.
  //
  // "What's happening" was removed on 2026-09-04 (see
  // identity-integrity.spec.ts), and must not drift back in.
  expect(order.audience).toBeLessThan(order.whatWeDo);
  expect(order.whatWeDo).toBeLessThan(order.workWithOdd);
  expect(order.workWithOdd).toBeLessThan(order.whyOdd);
  // The mission is followed by evidence, then by logos.
  expect(order.whyOdd).toBeLessThan(order.proof);
  expect(order.proof).toBeLessThan(order.featuredIn);
  // The video is the break between the argument and the ask. Asserted so a
  // later pass can't quietly move the page's only moving image above the
  // proof, where it would interrupt the case rather than close it.
  expect(order.featuredIn).toBeLessThan(order.video);
  expect(order.video).toBeLessThan(order.participate);
});

test('every audience split on home puts creatives before business', async ({ page }) => {
  await page.goto('/');

  // A sitewide editorial rule from the 2026-09-11 reorg, and the kind that
  // silently regresses: both of these sections take their order from content
  // (Converge's `creativeFirst`, index.json's `participate` array), so a
  // reordered JSON array is all it would take.
  const splits = await page.evaluate(() => {
    const html = document.documentElement.innerHTML;
    const audience = html.indexOf('Who ODD is for');
    const participate = html.indexOf('Ways to take part');
    return {
      converge: {
        creative: html.indexOf('For creatives', audience),
        business: html.indexOf('For business', audience),
      },
      participate: {
        creative: html.indexOf('For creatives', participate),
        business: html.indexOf('For business', participate),
      },
    };
  });

  for (const [section, { creative, business }] of Object.entries(splits)) {
    expect(creative, `"${section}" has no creative side`).toBeGreaterThan(-1);
    expect(business, `"${section}" has no business side`).toBeGreaterThan(-1);
    expect(creative, `"${section}" puts business before creatives`).toBeLessThan(business);
  }
});

test('ODDfest tells its story in the order Ronny asked for', async ({ page }) => {
  await page.goto('/oddfest');

  // Aki's 2026-10-13 order: hero, what it is + how it works (one compact
  // block), how to join, Highlights (the 2026 look-back moved in here from
  // the top), FAQ. It replaced the 2026-09-11 rebuild order, which opened
  // with the look-back. Source order, not "the section exists" — the two
  // are exactly what a screenshot cannot tell apart once a section moves.
  // See oddfest.astro's own comments for why each one sits where it does.
  const order = await page.evaluate(() => {
    const html = document.documentElement.innerHTML;
    return {
      hero: html.indexOf('oddfest-hero'),
      howItWorks: html.indexOf('oddf-layer'),
      join: html.indexOf('id="join"'),
      lookBack: html.indexOf('oddf-lookback'),
      faq: html.indexOf('Practical / FAQ'),
    };
  });

  for (const [name, index] of Object.entries(order)) {
    expect(index, `ODDfest section "${name}" is missing`).toBeGreaterThan(-1);
  }

  expect(order.hero).toBeLessThan(order.howItWorks);
  expect(order.howItWorks).toBeLessThan(order.join);
  expect(order.join).toBeLessThan(order.lookBack);
  expect(order.lookBack).toBeLessThan(order.faq);
});

test('ODDfest no longer promises an unbuilt shared platform', async ({ request }) => {
  // The "shared platform" block described 2027 programme/discovery features
  // that were neither built nor confirmed, and was deleted on 2026-09-11.
  // This asserts it stays deleted rather than drifting back in as copy — the
  // same rule that keeps `examples` and `programme` empty until they are real.
  const body = await (await request.get('/oddfest')).text();
  expect(body, '/oddfest advertises a platform that does not exist yet').not.toContain(
    'The shared platform',
  );
});

test('the participation band uses the approved final wording', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ways to take part.' })).toBeVisible();
});

test('no page still carries the superseded participation wording', async ({ page, request }) => {
  for (const route of ['/', '/about', '/oddspace', '/oddfest']) {
    const body = await (await request.get(route)).text();
    expect(body, `${route} still contains the pre-rewrite line`).not.toContain(
      'The way in is by participation',
    );
  }
  await page.goto('/');
});

test('ODDspace does not answer an accessibility question with reassurance', async ({ request }) => {
  const main = await (await request.get('/oddspace')).text();
  // Raw HTML: a straight apostrophe renders as &#39;.
  expect(main).not.toMatch(/we(?:'|&#39;)ll make sure it works/);
  expect(main).not.toContain('we’ll make sure it works');

  // The practical accessibility answer now lives on the pages where a visitor
  // actually needs it: membership and venue booking.
  for (const route of ['/oddspace/membership', '/oddspace/venue']) {
    const body = await (await request.get(route)).text();
    expect(body).toMatch(/We are still verifying the building(?:'|&#39;)s accessibility details/);
  }
});

// "The contact form names the site it actually belongs to" used to live here,
// asserting a hidden #cf-subject field. The subject is now built server-side by
// the Growth OS Worker (../odd-growth-os's worker/src/index.ts), because the
// recipient is chosen there too — so the assertion moved with the behaviour, to
// that repo's worker/src/index.test.ts ("… — allthingsodd.co contact form").
// What this site still owns is sending the right topic, covered by
// contact-routing.spec.ts. The rule it protects is unchanged: the old oddfest.co
// site still has its own forms, and the two must be tellable apart in the inbox.

test('nothing user-facing still advertises the retired production domain', async ({ request }) => {
  // hello@oddfest.co / ronny@oddfest.co are canonical email infrastructure
  // and stay (a separate, unapproved migration); the *site* naming itself
  // oddfest.co after the cutover is what was stale.
  for (const route of ['/', '/about', '/oddspace', '/contact']) {
    const body = await (await request.get(route)).text();
    const nonEmail = body.replace(/[\w.-]+@oddfest\.co/g, '');
    expect(nonEmail, `${route} still refers to oddfest.co outside an email address`).not.toContain(
      'oddfest.co',
    );
  }
});

test('ODDference shows its approved eight-question FAQ after tickets and partnerships', async ({
  page,
}) => {
  await page.goto('/oddference');

  const faq = page.locator('#faq');
  await expect(faq.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible();
  await expect(faq.locator('details')).toHaveCount(8);

  const questions = [
    'Who is ODDference for?',
    'Why is ODDference relevant to my work?',
    'What will I take back to my organisation?',
    'How is ODDference different from other business conferences?',
    'Who will I meet?',
    'What can I expect from the programme?',
    'Why book before the full programme is announced?',
    'Where and when does ODDference take place?',
  ];
  await expect(faq.locator('summary')).toHaveText(questions);

  const positions = await page.evaluate(() => ({
    tickets: document.getElementById('tickets')?.getBoundingClientRect().top,
    faq: document.getElementById('faq')?.getBoundingClientRect().top,
  }));
  expect(positions.faq).toBeGreaterThan(positions.tickets ?? Infinity);

  const firstItem = faq.locator('details').first();
  await expect(firstItem).not.toHaveAttribute('open', '');
  await firstItem.locator('summary').click();
  await expect(firstItem).toHaveAttribute('open', '');
  await expect(firstItem).toContainText('decision-makers who recognise');
});


test('ODDference shows the 2026 speaker banner after its three themes and omits the former session list', async ({ page }) => {
  await page.goto('/oddference');
  await expect(page.locator('.oddc-past-sub')).toHaveCount(1);
  await expect(page.locator('.oddc-sessions-sub')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'What was on stage.' })).toHaveCount(0);
  const order = await page.evaluate(() => {
    const themes = document.querySelector('.oddc-reasons');
    const past = document.querySelector('.oddc-past-sub');
    const tickets = document.querySelector('#tickets');
    if (!themes || !past || !tickets) return null;
    return {
      themesBeforePast: !!(themes.compareDocumentPosition(past) & Node.DOCUMENT_POSITION_FOLLOWING),
      pastBeforeTickets: !!(past.compareDocumentPosition(tickets) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  expect(order).toEqual({ themesBeforePast: true, pastBeforeTickets: true });
});

test('ODDference speaker bios render without mirrored flips on narrow mobile screens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/oddference');
  const card = page.locator('.spk-card').filter({ has: page.locator('.spk-name', { hasText: 'Ada Parris' }) });
  await expect(card).toHaveCount(1);
  await expect(card.locator('.spk-front .spk-name')).toBeVisible();
  await expect(card.locator('.spk-front .spk-hook')).toHaveCount(0);
  await expect(card.locator('.spk-back .spk-hook')).not.toBeVisible();
  await card.locator('.spk-open').click();
  await expect(card.locator('.spk-back .spk-hook')).toBeVisible();
  await expect(card.locator('.spk-bio')).toBeVisible();
  await expect(card.getByRole('link', { name: /adahparris\.com/ })).toBeVisible();
  const geometry = await card.evaluate((element) => {
    const front = element.querySelector<HTMLElement>('.spk-front')!;
    const back = element.querySelector<HTMLElement>('.spk-back')!;
    const flip = element.querySelector<HTMLElement>('.spk-flip')!;
    return {
      frontBottom: front.getBoundingClientRect().bottom,
      bioTop: back.getBoundingClientRect().top,
      flipTransform: getComputedStyle(flip).transform,
      backTransform: getComputedStyle(back).transform,
      fullHeight: element.getBoundingClientRect().height,
      frontHeight: front.getBoundingClientRect().height,
    };
  });
  expect(geometry.flipTransform).toBe('none');
  expect(geometry.backTransform).toBe('none');
  expect(geometry.fullHeight).toBeGreaterThan(0);
  await card.locator('.spk-close').click();
  await expect(card.locator('.spk-front .spk-name')).toBeVisible();
  await expect(card.locator('.spk-back .spk-hook')).not.toBeVisible();
});


test('ODDference speakers have public relevance hooks and mobile-readable biographies', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/oddference');
  const hooks = page.locator('.spk-card .spk-hook');
  await expect(hooks).toHaveCount(6);
  await expect(hooks.first()).toHaveText('How do you help people become changemakers?');
  await expect(hooks.nth(1)).toContainText('beauty change how we do business');
  await expect(page.locator('.spk-card .spk-bio')).toHaveCount(6);
  await expect(page.locator('.spk-card .spk-bio').first()).toContainText('2008 presidential campaign');
  await expect(page.locator('.spk-card .spk-bio').last()).toContainText('human agency');

  const first = page.locator('.spk-card').first();
  await expect(first.locator('.spk-front .spk-hook')).toHaveCount(0);
  await expect(first.locator('.spk-back .spk-hook')).not.toBeVisible();
  await first.locator('.spk-open').click();
  await expect(first.locator('.spk-back .spk-hook')).toBeVisible();
  expect(await first.locator('.spk-back').evaluate((element) => getComputedStyle(element).transform)).toBe('none');
});

test('ODDference archive photos are monochrome and outdated ticket copy is removed', async ({
  page,
}) => {
  await page.goto('/oddference');
  const past = page.locator('.oddc-past-card img').first();
  await expect(past).toBeVisible();
  expect(await past.evaluate((img) => getComputedStyle(img).filter)).toContain('grayscale(1)');
  const current = page.locator('.spk-front.has-photo img').first();
  expect(await current.evaluate((img) => getComputedStyle(img).filter)).not.toContain('grayscale(1)');
  await expect(
    page.getByRole('heading', {
      name: 'What can business and wider society learn from creative expertise?',
    }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Join ODDference 2027.' })).toBeVisible();
  await expect(page.locator('#faq summary')).toContainText([
    'Who is ODDference for?',
    'Why is ODDference relevant to my work?',
    'What will I take back to my organisation?',
    'How is ODDference different from other business conferences?',
    'Who will I meet?',
    'What can I expect from the programme?',
    'Why book before the full programme is announced?',
    'Where and when does ODDference take place?',
  ]);
});


test('ODDference public speaker positioning follows the submitted speaker bios', async ({ page }) => {
  await page.goto('/oddference');
  const cards = page.locator('.spk-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.nth(1).locator('.spk-hook')).toHaveText('Can beauty change how we do business?');
  await expect(cards.nth(2).locator('.spk-hook')).toHaveText('What type of ancestor do you want to be?');
  await expect(cards.nth(3).locator('.spk-hook')).toHaveText(
    'How do you listen and collaborate when nothing is certain?',
  );
  await expect(cards.nth(5).locator('.spk-hook')).toHaveText(
    'What does human agency mean in the age of AI?',
  );
  await expect(cards.nth(1).locator('.spk-bio')).toContainText('House of Beautiful Business');
  await expect(cards.nth(2).locator('.spk-bio')).toContainText('Leadership Legacy');
  await expect(cards.nth(3).locator('.spk-bio')).toContainText('freelance');
  await expect(cards.nth(5).locator('.spk-bio')).toContainText('Katapult Future Fest');
});


test('ODDference keeps speaker questions on the reverse and places the aftermovie after tickets', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/oddference');
  const cards = page.locator('.spk-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('.spk-front .spk-hook')).toHaveCount(0);
  await expect(cards.locator('.spk-back .spk-hook')).toHaveCount(6);
  await expect(cards.first().locator('.spk-front .spk-name')).toBeVisible();
  const order = await page.evaluate(() => {
    const tickets = document.querySelector('#tickets');
    const film = document.querySelector('.aftermovie-feature');
    const faq = document.querySelector('#faq');
    if (!tickets || !film || !faq) return null;
    return {
      aftermovieAfterTickets: !!(tickets.compareDocumentPosition(film) & Node.DOCUMENT_POSITION_FOLLOWING),
      aftermovieBeforeFaq: !!(film.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  expect(order).toEqual({ aftermovieAfterTickets: true, aftermovieBeforeFaq: true });
});


test('Work with ODD uses a collaborative invitation in its contact section', async ({ page }) => {
  await page.goto('/work-with-odd');
  await expect(page.getByRole('heading', { name: 'What should we make happen together?' })).toBeVisible();
  await expect(page.getByText('What are you trying to make happen?', { exact: true })).toHaveCount(0);
});
