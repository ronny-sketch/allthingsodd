// "Walk the house" on /oddtheatre: four toggle buttons (aria-pressed) light one
// level of the cross-section and swap in that stop's copy and photograph. The
// server renders the default stop already selected, so without this script the
// page is a still, complete picture (a <noscript> style shows every stop).
document.querySelectorAll<HTMLElement>('[data-wth]').forEach((root) => {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-stop-btn]')];
  const stops = [...root.querySelectorAll<HTMLElement>('[data-stop]')];
  const levels = [...root.querySelectorAll<SVGGElement>('[data-level]')];
  function pick(id: string): void {
    root.dataset.active = id;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stopBtn === id)));
    stops.forEach((s) => (s.hidden = s.dataset.stop !== id));
    levels.forEach((g) => g.classList.toggle('is-active', g.dataset.level === id));
  }
  buttons.forEach((b) => b.addEventListener('click', () => pick(b.dataset.stopBtn!)));
  // The drawing itself is a pointer shortcut; keyboard users have the buttons.
  levels.forEach((g) => g.addEventListener('click', () => pick(g.dataset.level!)));
});
