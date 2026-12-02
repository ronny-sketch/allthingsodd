// Ticketing config — the one event this storefront sells right now. See
// ../../odd-growth-os/ops/TICKETING_IMPLEMENTATION_PLAN.md for the backend
// this talks to.
export const EVENT_SLUG = 'oddference-2027';

// Public by design (Stripe publishable keys are meant to ship to the
// browser) — same "ships inert until configured" pattern as
// analytics-config.ts's GA_MEASUREMENT_ID. LIVE key (pk_live_), set
// 2026-10-07 — this alone opens sales on the public hosts (salesEnabled()).
// It must match the live STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET on the
// Worker in ../../../odd-growth-os; mismatched modes break checkout. The
// previous test key (pk_test_51UAbRu…, a Stripe sandbox) is in git history.
export const STRIPE_PUBLISHABLE_KEY: string | null =
  'pk_live_51UAX8rI8d2WCGJyIoZp80ObRQowPMeNG7EQ6Ft7thajpLoeAIisD1aeWKVKecZhrc7gIMviG9jFyWwVo4TRYvzVv002acQf0wL';

// Loaded only on /tickets/checkout — never sitewide. "dahlia" matches the
// API version pinned in ../../../odd-growth-os/worker/src/tickets/stripe.ts;
// keep both in sync if either is ever bumped.
export const STRIPE_JS_URL = 'https://js.stripe.com/dahlia/stripe.js';

// The hosts where a visitor is a real buyer holding a real card.
//
// Keep in sync with the deploy job's PRIMARY_DOMAIN/LEGACY_DOMAIN in
// .github/workflows/ci.yml, and with ALLOWED_ORIGINS in
// ../../../odd-growth-os/worker/src/index.ts.
export const PUBLIC_HOSTS: readonly string[] = [
  'allthingsodd.co',
  'www.allthingsodd.co',
  'odd-field-guide.surge.sh',
];

/**
 * Whether this page may present a ticket as buyable.
 *
 * WHY THIS EXISTS (2026-09-21). Production was serving `/tickets` with Blind
 * Bird `active` and ten available, while `/tickets/checkout` loaded
 * `pk_test_…` — a Stripe TEST MODE key. A real buyer could fill the cart,
 * enter their details and reach a payment form that could never take their
 * money. The ticket store recorded eleven orders and EUR 6,036 attempted
 * against zero payments and zero tickets issued between 1 and 17 September.
 * Nothing in the build, the tests or the deploy could see it, because every
 * one of those runs against localhost, where a test-mode key is exactly
 * right.
 *
 * So the rule is derived rather than configured. There is no flag to flip and
 * nothing to remember: the day a `pk_live_` key is set here, sales open by
 * themselves, and until then the public site does not offer a purchase.
 *
 *   pk_live_ key          → open, anywhere.
 *   pk_test_ key, non-public host → open (a test-mode purchase is a real
 *                           purchase in test mode, and that path has to stay
 *                           testable locally and in CI).
 *   pk_test_ key, public host     → CLOSED.
 *   no key at all         → CLOSED everywhere.
 *
 * `?sales=closed` forces the closed state anywhere, so the not-yet-on-sale
 * page can be reviewed and tested on a machine where sales are open. There is
 * deliberately NO opposite switch: forcing sales closed can only ever
 * under-promise, while forcing them open would be a way to put a test-mode
 * checkout in front of someone's card.
 */
export function salesEnabled(loc: { hostname: string; search: string }): boolean {
  if (new URLSearchParams(loc.search).get('sales') === 'closed') return false;
  if (!STRIPE_PUBLISHABLE_KEY) return false;
  if (STRIPE_PUBLISHABLE_KEY.startsWith('pk_live_')) return true;
  return !PUBLIC_HOSTS.includes(loc.hostname);
}

// Editorial tier labels. Growth OS remains authoritative for ticket IDs,
// prices, VAT, availability and inclusions. Regular's backend name must also
// be updated separately so payment receipts use the same public name.
export const TICKET_DISPLAY_DESCRIPTIONS: Record<string, string> = {
  'blind-bird': 'For those who believed in ODDference before the full picture emerged.',
  'early-bird': 'Secure your place early and save €100 compared to the regular ticket price.',
  regular: 'Your ticket to two days of unexpected perspectives and extraordinary encounters.',
};

export function ticketDisplayName(slug: string, catalogName: string): string {
  return slug === 'regular' ? 'ODD Bird' : catalogName;
}

export function ticketDisplayDescription(slug: string, catalogDescription: string): string {
  return TICKET_DISPLAY_DESCRIPTIONS[slug] ?? catalogDescription;
}
