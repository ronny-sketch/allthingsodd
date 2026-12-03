// "Walk the house" on /oddtheatre: the lift bar marks the room you are in.
// Everything else is plain links and scroll, so without this script the house
// still works and the bar is simply four links with none marked. A room is
// "the one you are in" when it crosses the middle of the screen.
const stops = [...document.querySelectorAll<HTMLAnchorElement>('[data-lift]')];
if (stops.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const here = (entry.target as HTMLElement).dataset.room;
        for (const a of stops) {
          if (a.dataset.lift === here) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  document.querySelectorAll('[data-room]').forEach((room) => io.observe(room));
}
