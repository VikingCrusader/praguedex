// The place an in-text link was clicked, so the "Back to" button can put the
// reader on that very link again (HistoryPage keeps the trail of them).
// Paragraphs carry data-in=<slug of their card>, links data-link=<target>.

const linksIn = (root, card) => [...root.querySelectorAll(`[data-in="${card}"] [data-link]`)];

// Which link of which card, and how high on the screen it was.
export function readingMark(link) {
  const card = link?.closest('[data-in]')?.dataset.in;
  const root = link?.closest('.history-book__page, .history-paged');
  if (!card || !root) return null;
  return { card, nth: linksIn(root, card).indexOf(link), top: link.getBoundingClientRect().top };
}

export const findMark = (root, mark) => (root ? linksIn(root, mark.card)[mark.nth] ?? null : null);

// The panel the link scrolls in, or null for the page itself.
function scrollerOf(el) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return null;
}

// Scrolls the link back to the height it was clicked at.
export function scrollToMark(link, mark, { smooth = false } = {}) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = Math.min(Math.max(mark.top, 90), Math.max(90, window.innerHeight - 140));
  (scrollerOf(link) ?? window).scrollBy({
    top: link.getBoundingClientRect().top - top,
    behavior: smooth && !calm ? 'smooth' : 'instant',
  });
}

// Lights the link up for a moment, so the eye finds the line.
export function flashMark(link) {
  link.focus({ preventScroll: true });
  link.classList.remove('is-return');
  void link.offsetWidth; // restart the animation
  link.classList.add('is-return');
  setTimeout(() => link.classList.remove('is-return'), 2600);
}
