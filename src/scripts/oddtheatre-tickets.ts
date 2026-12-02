// /oddtheatre's ticket tiers are static: "Get Blind Bird" never goes to
// checkout, it opens the draft note under the cards.
const note = document.getElementById('otp-note');
const cta = document.querySelector<HTMLAnchorElement>('[data-ticket-cta] .pill');
if (note && cta) {
  cta.setAttribute('role', 'button');
  cta.setAttribute('aria-controls', 'otp-note');
  cta.setAttribute('aria-expanded', 'false');
  cta.addEventListener('click', (e) => {
    e.preventDefault();
    note.hidden = !note.hidden;
    cta.setAttribute('aria-expanded', String(!note.hidden));
  });
}
