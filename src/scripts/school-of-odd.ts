// /school-of-odd/: the two things on the page that flip.
//
// 1. The hero's role word. One word at a time from the list the page prints
//    in `data-roles`, turned over like a board. Reduced motion: it does not
//    turn, the first role stays. The roles are also real text for a screen
//    reader (the page's `.sr-only` label), so nothing depends on this script.
// 2. The talent cards. Both faces are in the markup; a click or a key press
//    turns a card and says so with `aria-pressed`. Hover turns it too, in CSS.

const still = window.matchMedia('(prefers-reduced-motion: reduce)');

const word = document.querySelector<HTMLElement>('[data-role-flip]');
if (word) {
  const roles: string[] = JSON.parse(word.dataset.roles ?? '[]');
  let index = 0;
  const turn = () => {
    if (still.matches || document.hidden || roles.length < 2) return;
    word.classList.add('is-turning');
    window.setTimeout(() => {
      index = (index + 1) % roles.length;
      word.textContent = roles[index] ?? '';
      word.classList.remove('is-turning');
    }, 220);
  };
  window.setInterval(turn, 1900);
}

for (const card of document.querySelectorAll<HTMLButtonElement>('[data-flip-card]')) {
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') === 'true';
    card.setAttribute('aria-pressed', String(!flipped));
  });
}
