// /tickets/checkout page controller — buyer details, then Stripe embedded
// payment. See ../../../odd-growth-os/ops/TICKETING_IMPLEMENTATION_PLAN.md's
// "Stripe flow" for the sequence this drives.
import { fetchCatalog, createCheckout, type CatalogTicketType } from './api';
import { loadCart, saveCart, revalidateCart, cartTotalQuantity, type Cart } from './cart';
import { formatMinor, formatRate, previewOrder, type OrderPreview } from './money';
import { EVENT_SLUG, STRIPE_PUBLISHABLE_KEY, salesEnabled, ticketDisplayName } from './config';
import { loadStripe, type EmbeddedCheckout } from './stripe-loader';
import { captureSubmitSource } from '../utm';
import { trackEvent } from '../analytics';
import { turnstileHeaders } from '../turnstile';
import { API_BASE } from '../api-base';
import { postJson, failureText } from '../post-json';
import { itemFor, toMajor } from './ecommerce';

const emptyNotice = document.getElementById('tixcEmptyNotice')!;
const layout = document.getElementById('tixcLayout')!;
const buyerForm = document.getElementById('tixcBuyerForm');
const companyToggle = document.getElementById('tixc-company-toggle');
const companyFields = document.getElementById('tixcCompanyFields')!;
const status = document.getElementById('tixcStatus')!;
const continueBtn = document.getElementById('tixcContinueBtn');
const paymentSection = document.getElementById('tixcPaymentSection')!;
const checkoutMount = document.getElementById('tixcCheckoutMount')!;
const paymentError = document.getElementById('tixcPaymentError')!;
const summary = document.getElementById('tixcSummary')!;
const notConnectedNotice = document.getElementById('tixcNotConnected');
const closedNotice = document.getElementById('tixcClosed');
const companyToggleLabel = document.getElementById('tixcCompanyToggleLabel');
const invoiceDetails = document.getElementById('tixcInvoiceDetails');
const companyNote = document.getElementById('tixcCompanyNote');
const invoiceSent = document.getElementById('tixcInvoiceSent');
const invoiceSentEmail = document.getElementById('tixcInvoiceSentEmail');

if (
  emptyNotice &&
  layout &&
  buyerForm instanceof HTMLFormElement &&
  companyToggle instanceof HTMLInputElement &&
  companyFields &&
  status &&
  continueBtn instanceof HTMLButtonElement &&
  paymentSection &&
  checkoutMount &&
  paymentError &&
  summary &&
  companyToggleLabel &&
  invoiceDetails &&
  companyNote &&
  invoiceSent &&
  invoiceSentEmail
) {
  let ticketTypes: CatalogTicketType[] = [];
  let currency = 'EUR';
  let pricesIncludeTax = true;
  let cart: Cart = {};
  let embeddedCheckout: EmbeddedCheckout | null = null;

  function ticketById(id: string): CatalogTicketType | undefined {
    return ticketTypes.find((t) => t.id === id);
  }

  function preview(entries: Array<[string, number]>): OrderPreview {
    const lines = entries.flatMap(([id, quantity]) => {
      const tt = ticketById(id);
      return tt && quantity > 0 ? [{ tt, quantity }] : [];
    });
    return previewOrder(lines, pricesIncludeTax);
  }

  // Subtotal + one VAT row per rate, only when VAT is added on top.
  function vatRowsHtml(totals: OrderPreview): string {
    if (totals.vat.length === 0) return '';
    const rows = [
      ['Subtotal', totals.subtotalMinor] as const,
      ...totals.vat.map((v) => [`VAT ${formatRate(v.rateBps)}`, v.amountMinor] as const),
    ];
    return `<div class="tixc-summary-lines tixc-summary-vat">${rows
      .map(
        ([label, amount]) => `<div class="tixc-summary-line">
          <span>${label}</span>
          <span>${formatMinor(amount, currency)}</span>
        </div>`,
      )
      .join('')}</div>`;
  }

  function renderSummary(): void {
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const lines = entries
      .map(([id, qty]) => {
        const tt = ticketById(id);
        if (!tt) return '';
        return `<div class="tixc-summary-line">
          <span>${qty} × ${escapeHtml(ticketDisplayName(tt.slug, tt.name))}</span>
          <span>${formatMinor(tt.displayPriceMinor * qty, tt.currency)}</span>
        </div>`;
      })
      .join('');
    const totals = preview(entries);
    summary.innerHTML = `
      <span class="eyebrow">ODDference 2027</span>
      <div class="tixc-summary-lines">${lines}</div>
      ${vatRowsHtml(totals)}
      <div class="tixc-summary-total-row">
        <span>Total</span>
        <span>${formatMinor(totals.totalMinor, currency)}</span>
      </div>
      ${pricesIncludeTax ? '<p class="tixc-summary-vat-note">VAT included where applicable</p>' : ''}
    `;
  }

  // Country is prefilled, so it only counts once something else is typed.
  const address = (f: Record<string, string>): string => {
    const lines = [f.billingAddress, `${f.billingPostalCode} ${f.billingCity}`.trim()].filter(
      Boolean,
    );
    return lines.length ? [...lines, f.billingCountry].filter(Boolean).join(', ') : '-';
  };

  // The invoice request is the cart itself (the summary beside the form
  // shows exactly what is asked for), sent as the message of a /api/contact
  // submission; name and email go in their own fields. No invoicing backend
  // exists, so a person on hello@ writes the invoice from this text. One
  // line with " | " between parts, because the Worker turns every line
  // break into a space (validate.ts str(), header-injection guard).
  // Billing details go last: the Worker cuts the message at 2,000 chars.
  function invoiceMessage(fields: Record<string, string>): string {
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const totals = preview(entries);
    return [
      'Invoice request, ODDference 2027',
      ...entries.map(([id, qty]) => {
        const tt = ticketById(id);
        return tt
          ? `${qty} x ${ticketDisplayName(tt.slug, tt.name)}: ${formatMinor(tt.displayPriceMinor * qty, tt.currency)}`
          : `${qty} x ${id}`;
      }),
      ...totals.vat.map(
        (v) => `VAT ${formatRate(v.rateBps)}: ${formatMinor(v.amountMinor, currency)}`,
      ),
      `Total: ${formatMinor(totals.totalMinor, currency)}${pricesIncludeTax ? ' (VAT included where applicable)' : ''}`,
      `Phone: ${fields.phone}`,
      `Company: ${fields.companyName || '-'}`,
      `VAT or Business ID: ${fields.vatId || '-'}`,
      `Address: ${address(fields)}`,
      `Billing details: ${fields.invoiceDetails || '-'}`,
    ].join(' | ');
  }

  const payMethod = (): 'card' | 'invoice' =>
    new FormData(buyerForm).get('payMethod') === 'invoice' ? 'invoice' : 'card';

  // Invoice: the company fields are always shown, so the toggle has nothing
  // to do. Card: back to the toggle's own state. Company stays optional
  // either way: a private person can ask for an invoice too.
  const applyPayMethod = (): void => {
    const invoice = payMethod() === 'invoice';
    companyToggleLabel.hidden = invoice;
    companyFields.hidden = !(invoice || companyToggle.checked);
    // Card: the receipt needs every company field once the box is ticked.
    // Required only while shown, so reportValidity() never points at a
    // hidden input; the invoice path keeps them optional.
    companyFields.querySelectorAll('input').forEach((input) => {
      input.required = !invoice && companyToggle.checked;
    });
    companyNote.hidden = invoice;
    invoiceDetails.hidden = !invoice;
    continueBtn.textContent = invoice ? 'Send invoice request' : 'Continue to payment';
    status.textContent = '';
  };

  buyerForm.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement | null)?.name === 'payMethod') applyPayMethod();
  });
  // A back/forward navigation can restore "invoice" as the checked radio.
  applyPayMethod();

  const sendInvoiceRequest = async (): Promise<void> => {
    const fields = Object.fromEntries(
      [...new FormData(buyerForm)].map(([k, v]) => [k, String(v).trim()]),
    );
    continueBtn.disabled = true;
    continueBtn.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending…';

    const result = await postJson(
      `${API_BASE}/api/contact`,
      {
        name: `${fields.firstName} ${fields.lastName}`,
        email: fields.email,
        topic: 'partnering',
        regarding: 'ODDference 2027 — invoice request',
        message: invoiceMessage(fields),
        ...captureSubmitSource(),
      },
      await turnstileHeaders(buyerForm),
    );

    continueBtn.disabled = false;
    continueBtn.removeAttribute('aria-busy');
    if (result.kind !== 'ok') {
      status.textContent =
        result.kind === 'refused'
          ? result.message
          : failureText(result.kind, 'email hello@oddfest.co');
      return;
    }

    const totals = preview(Object.entries(cart));
    trackEvent('generate_lead', {
      currency,
      value: toMajor(totals.totalMinor),
      lead_source: 'ticket_invoice',
    });
    // The order now lives in hello@'s inbox; an emptied cart keeps the
    // visitor from paying for the same seats by card later by mistake.
    saveCart({});
    invoiceSentEmail.textContent = fields.email;
    buyerForm.hidden = true;
    invoiceSent.hidden = false;
    invoiceSent.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // The button that had focus is gone with the form; hand focus to the answer.
    invoiceSent.focus({ preventScroll: true });
  };

  function escapeHtml(value: string): string {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }

  companyToggle.addEventListener('change', applyPayMethod);

  buyerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (continueBtn.disabled) return; // double-click guard

    // The form is novalidate, so the browser checks nothing on submit by
    // itself; this shows its messages on the first empty or malformed field.
    if (!buyerForm.reportValidity()) return;
    if (payMethod() === 'invoice') return sendInvoiceRequest();
    const formData = new FormData(buyerForm);
    const field = (key: string) => String(formData.get(key) ?? '').trim();
    const email = field('email');
    const firstName = field('firstName');
    const lastName = field('lastName');
    const phone = field('phone');

    if (!STRIPE_PUBLISHABLE_KEY) {
      status.textContent =
        "Payment isn't connected yet — please email hello@oddfest.co to reserve your ticket.";
      return;
    }

    continueBtn.disabled = true;
    continueBtn.setAttribute('aria-busy', 'true');
    status.textContent = 'Setting up secure payment…';
    paymentError.hidden = true;

    const items = Object.entries(cart).map(([ticketTypeId, quantity]) => ({
      ticketTypeId,
      quantity,
    }));
    const buyer = {
      email,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      phone,
      // Company details only when buying as a company; they go on the
      // receipt in the confirmation email.
      ...(companyToggle.checked && {
        companyName: field('companyName'),
        vatId: field('vatId'),
        billingAddress: field('billingAddress'),
        billingPostalCode: field('billingPostalCode'),
        billingCity: field('billingCity'),
        billingCountry: field('billingCountry'),
      }),
    };

    const result = await createCheckout(
      EVENT_SLUG,
      items,
      buyer,
      captureSubmitSource(),
      await turnstileHeaders(buyerForm),
    );

    if (!result.ok) {
      status.textContent = '';
      paymentError.hidden = false;
      paymentError.textContent = result.message;
      continueBtn.disabled = false;
      continueBtn.removeAttribute('aria-busy');
      return;
    }

    sessionStorage.setItem('odd_tickets_order_token_v1', result.orderToken);
    buyerForm.querySelectorAll('input').forEach((input) => (input.disabled = true));
    status.textContent = 'Details confirmed.';
    paymentSection.hidden = false;
    paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      const stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);
      embeddedCheckout = await stripe.createEmbeddedCheckoutPage({
        fetchClientSecret: async () => result.clientSecret,
      });
      embeddedCheckout.mount('#tixcCheckoutMount');
      trackEvent('add_payment_info', {
        currency,
        value: toMajor(result.totalMinor),
        payment_type: 'stripe',
        items: Object.entries(cart).flatMap(([id, quantity]) => {
          const tt = ticketTypes.find((t) => t.id === id);
          return tt && quantity > 0 ? [itemFor(tt, quantity, EVENT_SLUG)] : [];
        }),
      });
    } catch (err) {
      console.error('Stripe embedded checkout failed to mount', err);
      paymentError.hidden = false;
      paymentError.textContent =
        "We couldn't load the payment form. Please refresh this page — your order is held for a few minutes.";
    }
  });

  (async function init() {
    // Before anything else: if card payment is not open, this page has no
    // job. A stale cart in localStorage or a shared link both land here.
    if (!salesEnabled(window.location)) {
      layout.hidden = true;
      if (closedNotice) closedNotice.hidden = false;
      return;
    }

    cart = loadCart();
    if (cartTotalQuantity(cart) === 0) {
      layout.hidden = true;
      emptyNotice.hidden = false;
      return;
    }

    const catalog = await fetchCatalog(EVENT_SLUG);
    if (!catalog) {
      status.textContent =
        "We couldn't load your order right now. Please refresh, or go back to Tickets.";
      continueBtn.disabled = true;
      return;
    }
    ticketTypes = catalog.ticketTypes;
    currency = catalog.event.currency;
    pricesIncludeTax = catalog.event.pricesIncludeTax !== false;

    const { cart: revalidated, changed, messages } = revalidateCart(cart, ticketTypes);
    cart = revalidated;
    if (changed) {
      saveCart(cart);
      if (cartTotalQuantity(cart) === 0) {
        layout.hidden = true;
        emptyNotice.hidden = false;
        emptyNotice.textContent = `${messages.join(' ')} Your cart is now empty.`;
        return;
      }
      const notice = document.createElement('p');
      notice.className = 'tixc-cart-notice';
      notice.setAttribute('role', 'status');
      notice.textContent = messages.join(' ');
      layout.prepend(notice);
    }

    renderSummary();

    if (!STRIPE_PUBLISHABLE_KEY && notConnectedNotice) {
      notConnectedNotice.hidden = false;
    }
  })();

  window.addEventListener('beforeunload', () => {
    embeddedCheckout?.destroy();
  });
}

export {};
