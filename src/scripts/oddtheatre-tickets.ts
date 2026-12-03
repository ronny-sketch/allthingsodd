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

// The ticket stamp in the corner steps aside where it would be in the way: over
// the hero (which has its own ticket button), inside the house (the rooms are
// the whole screen and their names run into that corner), and from the tickets
// down. It is rendered off (so it cannot flash over the hero before this runs)
// and a <noscript> rule on the page shows it when scripting is off.
const stamp = document.querySelector<HTMLElement>('[data-ticket-stamp]');
const hero = document.querySelector('.otp-hero');
const house = document.getElementById('house');
const tickets = document.getElementById('tickets');
if (stamp && hero && tickets && 'IntersectionObserver' in window) {
  const off = new Set<Element>([hero]);
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      // Tickets: reached or passed, so the footer below them stays clear too.
      const away =
        entry.isIntersecting || (entry.target === tickets && entry.boundingClientRect.top < 0);
      if (away) off.add(entry.target);
      else off.delete(entry.target);
    }
    stamp.toggleAttribute('data-off', off.size > 0);
  });
  for (const zone of [hero, house, tickets]) if (zone) io.observe(zone);
}
