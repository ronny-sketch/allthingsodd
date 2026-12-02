// ODDference ticket tiers, resolved from the ticket backend at runtime.
//
// Why this exists: the /oddference marketing page and the /tickets storefront
// were two independent descriptions of the same three ticket types, and they
// had already drifted — on 2026-09-03 `oddference.json` advertised Blind Bird
// at EUR 300 while GET /api/tickets/catalog (the price Stripe actually
// charges) said EUR 250. Nothing in the build or the test suite could see
// that, because nothing compared them. The copywriting master is explicit
// that price, sale window, availability, benefits and active/inactive state
// are backend-owned; this makes that literally true on the marketing page
// too, instead of asking an editor to remember.
//
// Same boundary discipline as everything else that talks to Growth OS (see
// AGENTS.md): this calls the documented route by URL and shape, imports no
// backend code, and never lets a browser-side price reach checkout — the
// storefront and the Worker resolve that themselves.
//
// Progressive enhancement, deliberately: the server-rendered card already
// carries a truthful price/status (kept in sync in content), so a blocked
// fetch, an offline visitor or a crawler sees a complete, honest ticket
// section rather than a spinner. This only ever *corrects* it.
import { fetchCatalog, type CatalogTicketType } from './tickets/api';
import { formatMinor, vatSuffix } from './tickets/money';
import { EVENT_SLUG, salesEnabled, ticketDisplayDescription, ticketDisplayName } from './tickets/config';

const STATUS_LABEL: Record<CatalogTicketType['status'], string> = {
  active: 'On sale now',
  upcoming: 'Not on sale yet',
  sold_out: 'Sold out',
  sale_ended: 'Sold out',
  hidden: '',
};

// Whether a ticket may be presented as buyable — see salesEnabled() in
// ./tickets/config.ts. This page is marketing, so the consequence of getting
// it wrong is a card-shaped promise ("Buy Blind Bird", "On sale now") that
// the checkout cannot keep.
const salesOpen = salesEnabled(window.location);

function setText(el: Element | null, value: string): void {
  if (el && el.textContent !== value) el.textContent = value;
}

// Editorial wording sits on top of the catalog without changing its authority
// over price, availability or what a ticket includes. Benefit rewrites are
// intentionally exact-string mappings: if the backend changes an inclusion,
// the new backend text wins instead of being hidden by stale marketing copy.
function applyEditorialCopy(card: HTMLElement, tt?: CatalogTicketType): void {
  const slug = card.dataset.ticketSlug ?? '';
  if (slug === 'regular') {
    setText(card.querySelector('.pricing-name'), ticketDisplayName(slug, tt?.name ?? 'Regular Ticket'));
  }
  const description = ticketDisplayDescription(slug, tt?.description ?? '');
  if (description) setText(card.querySelector('.pricing-desc'), description);

  if (slug === 'blind-bird') {
    setText(card.querySelector('.pricing-audience'), 'The lowest price');
    setText(
      card.querySelector('.pricing-note-link'),
      'Questions before booking? Email hello@oddfest.co',
    );

    const benefitCopy = new Map<string, string>([
      ['The lowest price ODDference 2027 will be sold at', 'Our lowest ticket price — guaranteed'],
      [
        "First to know the 2027 programme as it's confirmed",
        'Programme updates as they’re announced',
      ],
    ]);
    for (const item of card.querySelectorAll('.pricing-benefits li')) {
      const replacement = benefitCopy.get(item.textContent?.trim() ?? '');
      if (replacement) setText(item, replacement);
    }
  }

  if (slug === 'early-bird') {
    // Only on the catalog's word: the build-time fallback has Early Bird on
    // sale since Blind Bird ended (2026-12-01).
    if (tt?.status === 'upcoming') {
      setText(card.querySelector('.pricing-status'), 'Available after Blind Bird');
    }
  }

  if (slug === 'regular') {
    if (!tt || tt.status === 'upcoming') {
      setText(card.querySelector('.pricing-status'), 'Available later');
    }
  }
}

function applyTier(
  card: HTMLElement,
  tt: CatalogTicketType,
  pricesIncludeTax: boolean | undefined,
): void {
  const isActive = tt.status === 'active' && tt.availableToPurchase > 0 && salesOpen;

  setText(card.querySelector('.pricing-price'), formatMinor(tt.displayPriceMinor, tt.currency));

  // "+ VAT 25.5%" beside an ex-VAT price. A catalog that does not say
  // whether its prices include VAT (a Worker older than 2026-09-14) leaves
  // the content's own priceNote alone rather than guessing either way.
  const priceNote = card.querySelector<HTMLElement>('.pricing-price-note');
  if (priceNote && pricesIncludeTax !== undefined) {
    const label = vatSuffix(tt, pricesIncludeTax);
    setText(priceNote, label);
    priceNote.hidden = label === '';
  }

  const status = card.querySelector<HTMLElement>('.pricing-status');
  if (status) {
    // Three different reasons an `active` tier is not buyable, and they are
    // not interchangeable: the sale has not opened (nothing is buyable yet),
    // the tier has run out (sold out), or it is genuinely on sale.
    let label: string;
    if (tt.status === 'active' && !salesOpen) label = 'Not yet on sale';
    else if (tt.status === 'active' && !isActive) label = STATUS_LABEL.sold_out;
    else label = STATUS_LABEL[tt.status];
    setText(status, label);
    status.hidden = label === '';
  }

  // Benefits are backend-owned too — an inclusion added to a ticket type in
  // D1 should not need a second edit here to become true on the page. An
  // empty list from the backend means "not set there", not "no benefits":
  // the reviewed CMS list stays rather than a blank card. Its items are
  // styled by PricingGrid.astro's :global(li) rule, since these new ones
  // carry no Astro scope attribute.
  const benefits = card.querySelector('.pricing-benefits');
  if (benefits && tt.benefits.length > 0) {
    benefits.replaceChildren(
      ...tt.benefits.map((b) => {
        const li = document.createElement('li');
        li.textContent = b;
        return li;
      }),
    );
  }

  // The active tier gets the conversion emphasis (solid CTA + the badge);
  // every tier with nothing to buy is locked — dimmed, its CTA hidden — the
  // same way: not on sale yet, or sold out / ended. Until 2026-12-02 a
  // sold-out tier stayed at full contrast ("you missed it"); Ronny asked for
  // Blind Bird to grey out like Regular once it ended, and the "Sold out"
  // status line already says the missing part. The one exception is an
  // active tier while the whole sale is closed: it reads "Not yet on sale"
  // and stays bright. Pill's own classes are reused rather than restyled —
  // see PricingGrid.astro.
  const locked = !isActive && !(tt.status === 'active' && !salesOpen);
  const cta = card.querySelector<HTMLAnchorElement>('a.pill');
  if (cta) {
    // Never the word "buy" while the checkout cannot take a card. The link
    // still goes to /tickets, which publishes the prices and the invoice
    // route either way.
    setText(cta, isActive ? `Buy ${ticketDisplayName(tt.slug, tt.name)}` : salesOpen ? 'See tickets' : 'See ticket details');
    cta.classList.toggle('pill-solid', isActive);
    cta.classList.toggle('pill-outline', !isActive);
    // Both attributes together, in both directions — the catalog is the
    // authority here, so a tier it has just opened must become a real,
    // focusable link, not merely a brighter-looking one. See Pill.astro's
    // `ariaDisabled` prop for why this stays an <a> throughout.
    if (locked) {
      cta.setAttribute('aria-disabled', 'true');
      cta.setAttribute('tabindex', '-1');
    } else {
      cta.removeAttribute('aria-disabled');
      cta.removeAttribute('tabindex');
    }
  }

  card.classList.toggle('is-recommended', isActive);
  card.classList.toggle('is-locked', locked);
  // Only the badge's *visibility* is backend-owned. Its text is editorial
  // (ODDference's is a sale deadline — "Available until 1 Nov 2026"), lives
  // in oddference.json and is rendered at build time, so it is deliberately
  // left alone here: the catalog has no field for it, and writing one from
  // this script would mean inventing copy.
  //
  // With the sale closed the badge is hidden for a second reason: ODDference's
  // reads "Available until 1 Nov 2026", and a deadline on a sale that has not
  // opened tells the reader they can buy until then.
  const badge = card.querySelector<HTMLElement>('.pricing-badge');
  if (badge) badge.hidden = !isActive;

  applyEditorialCopy(card, tt);
}

async function sync(cards: HTMLElement[]): Promise<void> {
  const catalog = await fetchCatalog(EVENT_SLUG);
  // Null covers every failure the fetch wrapper swallows (offline, CORS,
  // 5xx, malformed JSON). Leaving the server-rendered card exactly as it is
  // is the correct fallback — it is not a placeholder.
  if (!catalog) return;

  const bySlug = new Map(catalog.ticketTypes.map((tt) => [tt.slug, tt]));
  for (const card of cards) {
    const tt = bySlug.get(card.dataset.ticketSlug ?? '');
    // A tier the catalog no longer publishes (or has hidden) is removed
    // rather than left advertising a price nothing will honour.
    if (!tt || tt.status === 'hidden') {
      card.remove();
      continue;
    }
    applyTier(card, tt, catalog.event.pricesIncludeTax);
  }
}

function start(): void {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-ticket-slug]'));
  if (cards.length === 0) return;

  // Apply purely editorial wording immediately; the live catalog still gets
  // the final say on price, availability and inclusions when it resolves.
  for (const card of cards) applyEditorialCopy(card);

  // Deferred until the ticket block is near the viewport, for the same
  // reason the ODDspace gallery is: this section is a long way below the
  // fold, the request is cross-origin, and a visitor who never reaches it
  // should not pay for it. It also keeps the fetch off the critical path
  // entirely — by the time anyone is reading prices, it has long since
  // resolved.
  const run = () => {
    // Belt and braces on top of fetchCatalog's own try/catch: nothing in
    // this module may ever reach the page as an unhandled rejection. WebKit
    // reports a refused cross-origin request as a page-level error, which
    // would otherwise surface on an unrelated page-error assertion.
    sync(cards).catch(() => {});
  };

  if (!('IntersectionObserver' in window)) {
    run();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      run();
    },
    { rootMargin: '400px 0px' },
  );
  for (const card of cards) observer.observe(card);
}

start();
