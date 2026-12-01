// /tickets page controller — catalog, quantity steppers, sticky desktop
// cart, mobile bottom bar + bottom sheet. See
// ../../../odd-growth-os/ops/TICKETING_IMPLEMENTATION_PLAN.md for the API
// this drives and docs/design-system.md for the token/component rules this
// follows (Pill markup replicated inline below rather than importing the
// .astro component, since this is plain client JS — same class names, so
// the CSS is shared).
import { fetchCatalog, type CatalogTicketType } from './api';
import { loadCart, saveCart, revalidateCart, cartTotalQuantity, type Cart } from './cart';
import { formatMinor, formatRate, previewOrder, vatSuffix, type OrderPreview } from './money';
import { EVENT_SLUG, salesEnabled } from './config';
import { trackEvent } from '../analytics';
import { itemFor, toMajor } from './ecommerce';

const STATUS_LABEL: Record<CatalogTicketType['status'], string> = {
  active: '',
  sold_out: 'Sold out',
  upcoming: 'Coming soon',
  sale_ended: 'Sold out',
  hidden: '',
};

// Editorial wording for the three public 2027 tiers. Price, actual sale
// state and availability remain backend-owned; this only keeps the ticket
// storefront aligned with the wording on the ODDference landing page.
const DESCRIPTION_BY_SLUG: Record<string, string> = {
  'blind-bird': 'Commit early and get ODDference 2027 at the lowest price it will be sold for.',
  'early-bird': 'For those joining us a little later.',
  regular: 'The standard ODDference 2027 ticket.',
};

const BENEFIT_COPY = new Map<string, string>([
  ['The lowest price ODDference 2027 will be sold at', 'Our lowest ticket price — guaranteed'],
  ["First to know the 2027 programme as it's confirmed", 'Programme updates as they’re announced'],
]);

function descriptionFor(tt: CatalogTicketType): string {
  return DESCRIPTION_BY_SLUG[tt.slug] ?? tt.description;
}

function benefitsFor(tt: CatalogTicketType): string[] {
  if (tt.slug !== 'blind-bird') return tt.benefits;
  return tt.benefits.map((benefit) => BENEFIT_COPY.get(benefit) ?? benefit);
}

// Whether this page may offer a purchase at all — see salesEnabled()'s own
// comment in ./config.ts for why production could take an order it could
// never charge. Read once: it cannot change while the page is open.
const salesOpen = salesEnabled(window.location);

// Hide the not-yet-on-sale notice immediately where sales are open, rather
// than revealing it where they are not. `salesOpen` is known synchronously
// from the hostname, so this costs no round trip; the reveal it replaces
// waited for the catalogue fetch and shifted the page 350px at 557ms. See
// the markup comment in ../../pages/tickets/index.astro for the measurement.
// Both directions: a live-key build serves it hidden (see index.astro).
document.getElementById('tixClosed')?.toggleAttribute('hidden', salesOpen);

// An `active` tier that cannot be bought because card payment is not open is
// not sold out and its sale has not ended — it has not started. Every other
// status still means what it says. Upcoming tiers get the same clearer
// wording used on the ODDference landing page.
function statusLabelFor(tt: CatalogTicketType): string {
  if (!salesOpen && tt.status === 'active') return 'Not yet on sale';
  if (tt.status === 'upcoming' && tt.slug === 'early-bird') return 'Available after Blind Bird';
  if (tt.status === 'upcoming' && tt.slug === 'regular') return 'Available later';
  return STATUS_LABEL[tt.status];
}

function escapeHtml(value: string): string {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

const list = document.getElementById('tixList')!;
const summary = document.getElementById('tixSummary')!;
const mobileBar = document.getElementById('tixMobileBar')!;
const mobileBarSummary = document.getElementById('tixMobileBarSummary')!;
const sheet = document.getElementById('tixSheet')!;
const sheetBackdrop = document.getElementById('tixSheetBackdrop')!;
const sheetContent = document.getElementById('tixSheetContent')!;
// A single persistent live region, updated via textContent only — never
// blown away by the bulk list/summary re-renders below (which would make
// a screen reader re-announce the entire catalog on every click). See
// docs/design-system.md's accessibility notes and CLAUDE.md's
// aria-live-on-cart-total requirement.
const cartStatus = document.getElementById('tixCartStatus')!;

if (
  list &&
  summary &&
  mobileBar &&
  mobileBarSummary &&
  sheet &&
  sheetBackdrop &&
  sheetContent &&
  cartStatus
) {
  let ticketTypes: CatalogTicketType[] = [];
  let currency = 'EUR';
  let pricesIncludeTax = true;
  let cart: Cart = {};

  function ticketById(id: string): CatalogTicketType | undefined {
    return ticketTypes.find((t) => t.id === id);
  }

  function lineTotal(id: string, qty: number): number {
    const tt = ticketById(id);
    return tt ? tt.displayPriceMinor * qty : 0;
  }

  function orderPreview(): OrderPreview {
    const lines = Object.entries(cart).flatMap(([id, quantity]) => {
      const tt = ticketById(id);
      return tt && quantity > 0 ? [{ tt, quantity }] : [];
    });
    return previewOrder(lines, pricesIncludeTax);
  }

  // What checkout will charge — including VAT added on top of ex-VAT prices.
  function cartTotal(): number {
    return orderPreview().totalMinor;
  }

  function renderRows(): void {
    if (ticketTypes.length === 0) {
      list.innerHTML =
        '<p class="tix-empty">Tickets aren\'t available right now — check back soon.</p>';
      return;
    }
    list.innerHTML = ticketTypes
      .map((tt) => {
        const qty = cart[tt.id] ?? 0;
        const isActive = salesOpen && tt.status === 'active';
        // Dimming is for a tier THIS reader cannot have while others can.
        // With the sale closed nobody can buy anything, so dimming all three
        // would just make the page look broken — the panel above says why.
        const dimmed = salesOpen && !isActive;
        const vat = vatSuffix(tt, pricesIncludeTax);
        const priceHtml = `<div class="tix-row-price">${formatMinor(tt.displayPriceMinor, tt.currency)}${
          vat ? `<span class="tix-row-price-vat">${vat}</span>` : ''
        }</div>`;
        const benefits = benefitsFor(tt);
        const benefitsHtml = benefits.length
          ? `<ul class="tix-row-benefits">${benefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        const actionHtml = isActive
          ? `<div class="tix-stepper" role="group" aria-label="Quantity of ${escapeHtml(tt.name)}">
              <button type="button" class="tix-stepper-btn" data-action="decrease" data-id="${tt.id}" aria-label="Decrease quantity of ${escapeHtml(tt.name)}" ${qty <= 0 ? 'disabled' : ''}>−</button>
              <span class="tix-stepper-qty" data-role="qty" data-id="${tt.id}">${qty}</span>
              <button type="button" class="tix-stepper-btn" data-action="increase" data-id="${tt.id}" aria-label="Increase quantity of ${escapeHtml(tt.name)}" ${qty >= tt.availableToPurchase ? 'disabled' : ''}>+</button>
            </div>`
          : `<span class="tix-status-badge">${statusLabelFor(tt)}</span>`;

        return `<div class="tix-row ${dimmed ? 'is-inactive' : ''}" data-ticket-id="${tt.id}">
          <div class="tix-row-main">
            <div class="tix-row-info">
              <span class="tix-row-name">${escapeHtml(tt.name)}</span>
              <p class="tix-row-desc">${escapeHtml(descriptionFor(tt))}</p>
              ${benefitsHtml}
            </div>
            ${priceHtml}
          </div>
          <div class="tix-row-action">${actionHtml}</div>
        </div>`;
      })
      .join('');
  }

  function summaryLinesHtml(): string {
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    if (entries.length === 0) {
      return '<p class="tix-summary-empty">No tickets selected yet.</p>';
    }
    return entries
      .map(([id, qty]) => {
        const tt = ticketById(id);
        if (!tt) return '';
        return `<div class="tix-summary-line">
          <span>${qty} × ${escapeHtml(tt.name)}</span>
          <span>${formatMinor(lineTotal(id, qty), tt.currency)}</span>
        </div>`;
      })
      .join('');
  }

  // Subtotal + one VAT row per rate, only when VAT is added on top.
  function vatRowsHtml(totals: OrderPreview): string {
    if (totals.vat.length === 0) return '';
    const rows = [
      ['Subtotal', totals.subtotalMinor] as const,
      ...totals.vat.map((v) => [`VAT ${formatRate(v.rateBps)}`, v.amountMinor] as const),
    ];
    return `<div class="tix-summary-lines tix-summary-vat">${rows
      .map(
        ([label, amount]) => `<div class="tix-summary-line">
          <span>${label}</span>
          <span>${formatMinor(amount, currency)}</span>
        </div>`,
      )
      .join('')}</div>`;
  }

  function summaryBodyHtml(): string {
    const totals = orderPreview();
    const hasItems = totals.totalMinor > 0;
    return `
      <span class="eyebrow">Your order</span>
      <div class="tix-summary-lines">${summaryLinesHtml()}</div>
      ${
        hasItems
          ? `${vatRowsHtml(totals)}
            <div class="tix-summary-total-row">
              <span>Total</span>
              <span>${formatMinor(totals.totalMinor, currency)}</span>
            </div>
            ${pricesIncludeTax ? '<p class="tix-summary-vat-note">VAT included where applicable</p>' : ''}`
          : ''
      }
      <button type="button" class="pill pill-solid tix-checkout-btn" id="tixCheckoutBtn" ${hasItems ? '' : 'disabled'}>
        Continue to checkout
      </button>
      <p class="tix-summary-pay-note">Pay by card or request an invoice on the next step.</p>
    `;
  }

  function renderSummary(): void {
    if (!salesOpen) {
      // Neither the desktop summary nor the mobile bar has anything to say:
      // there is no cart to check out. Leaving an empty panel behind would
      // read as a loading failure.
      summary.hidden = true;
      mobileBar.hidden = true;
      return;
    }
    summary.innerHTML = summaryBodyHtml();
    summary.querySelector('#tixCheckoutBtn')?.addEventListener('click', goToCheckout);

    const qty = cartTotalQuantity(cart);
    if (qty > 0) {
      mobileBar.hidden = false;
      mobileBarSummary.textContent = `${qty} ticket${qty === 1 ? '' : 's'} · ${formatMinor(cartTotal(), currency)}`;
    } else {
      mobileBar.hidden = true;
      closeSheet();
    }

    if (!sheet.hidden) {
      sheetContent.innerHTML = summaryBodyHtml();
      sheetContent.querySelector('#tixCheckoutBtn')?.addEventListener('click', goToCheckout);
    }
  }

  function render(): void {
    renderRows();
    renderSummary();
  }

  function setQuantity(id: string, qty: number): void {
    const tt = ticketById(id);
    if (!tt) return;
    const previous = cart[id] ?? 0;
    const clamped = Math.max(0, Math.min(qty, tt.availableToPurchase));
    if (clamped <= 0) delete cart[id];
    else cart[id] = clamped;
    saveCart(cart);
    render();
    cartStatus.textContent = `${tt.name} quantity: ${clamped}. Cart total: ${formatMinor(cartTotal(), currency)}.`;
    // GA4's add_to_cart/remove_from_cart carry the change, not the new
    // total. A stepper that goes 2 -> 1 is one removal, not one addition of
    // one; reporting the absolute quantity is how a cart's contents end up
    // counted several times over.
    const delta = clamped - previous;
    if (delta !== 0) {
      trackEvent(delta > 0 ? 'add_to_cart' : 'remove_from_cart', {
        currency: tt.currency,
        value: toMajor(tt.displayPriceMinor * Math.abs(delta)),
        items: [itemFor(tt, Math.abs(delta), EVENT_SLUG)],
      });
    }
  }

  function goToCheckout(): void {
    if (cartTotalQuantity(cart) === 0) return;
    trackEvent('begin_checkout', {
      currency,
      value: toMajor(cartTotal()),
      items: Object.entries(cart).flatMap(([id, quantity]) => {
        const tt = ticketById(id);
        return tt && quantity > 0 ? [itemFor(tt, quantity, EVENT_SLUG)] : [];
      }),
    });
    window.location.href = '/tickets/checkout';
  }

  function openSheet(): void {
    sheet.hidden = false;
    sheetBackdrop.hidden = false;
    sheetContent.innerHTML = summaryBodyHtml();
    sheetContent.querySelector('#tixCheckoutBtn')?.addEventListener('click', goToCheckout);
    document.body.style.overflow = 'hidden';
    (sheet.querySelector('.tix-sheet-close') as HTMLElement | null)?.focus();
  }

  function closeSheet(): void {
    sheet.hidden = true;
    sheetBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  list.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const btn = target.closest<HTMLButtonElement>('.tix-stepper-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    if (!id) return;
    const current = cart[id] ?? 0;
    setQuantity(id, btn.dataset.action === 'increase' ? current + 1 : current - 1);
  });

  mobileBar.addEventListener('click', openSheet);
  sheetBackdrop.addEventListener('click', closeSheet);
  document.getElementById('tixSheetClose')?.addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });

  (async function init() {
    const catalog = await fetchCatalog(EVENT_SLUG);
    if (!catalog) {
      list.innerHTML =
        '<p class="tix-error">We couldn\'t load tickets right now. Please refresh, or email hello@oddfest.co.</p>';
      list.setAttribute('aria-busy', 'false');
      return;
    }
    ticketTypes = catalog.ticketTypes;
    currency = catalog.event.currency;
    pricesIncludeTax = catalog.event.pricesIncludeTax !== false;

    // Fired here rather than on page load: before the catalog resolves
    // there is no list to have viewed, and an empty items array is what
    // makes GA4 drop the event from the funnel without saying so.
    trackEvent('view_item_list', {
      item_list_id: EVENT_SLUG,
      item_list_name: catalog.event.name,
      items: ticketTypes
        .filter((tt) => tt.status === 'active')
        .map((tt) => itemFor(tt, 1, EVENT_SLUG)),
    });

    const persisted = salesOpen ? loadCart() : {};
    const { cart: revalidated, changed, messages } = revalidateCart(persisted, ticketTypes);
    cart = revalidated;
    if (changed) saveCart(cart);

    list.setAttribute('aria-busy', 'false');
    render();

    if (messages.length > 0) {
      const notice = document.createElement('p');
      notice.className = 'tix-cart-notice';
      notice.setAttribute('role', 'status');
      notice.textContent = messages.join(' ');
      list.prepend(notice);
    }
  })();
}

export {};
