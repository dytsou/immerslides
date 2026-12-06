import { observeResize } from '../../resize.js';
import type { CodeLineRange } from '../highlighting.js';

export function withOffsets<T extends { text: string }>(tokens: readonly T[]) {
  let offset = 0;
  return tokens.map((token) => {
    const entry = { offset, token };
    offset += token.text.length;
    return entry;
  });
}

/* Scrolls the focused lines to the middle of the code block. */
export function scrollFocusIntoView(
  element: HTMLPreElement,
  focus: readonly CodeLineRange[] | undefined,
  instant: boolean,
) {
  const first = element.querySelector<HTMLElement>('[data-focused="true"]');
  if (!first) return;
  const top =
    first.offsetTop + Number.parseFloat(getComputedStyle(element).paddingTop);
  const end = Math.max(...focus!.map(([, end]) => end));
  const last = element.querySelector<HTMLElement>(`[data-line="${end}"]`)!;
  const height = last.offsetTop + last.offsetHeight - first.offsetTop;
  const scrollTop = Math.max(
    0,
    top - Math.max(0, (element.clientHeight - height) / 2),
  );
  element.scrollTo({
    top: scrollTop,
    behavior: instant ? 'instant' : 'smooth',
  });
}

/* Makes the block keyboard-scrollable only while it overflows, and keeps that current as it resizes. */
export function observeOverflow(element: HTMLPreElement) {
  const sync = () => {
    const overflows =
      element.scrollHeight > element.clientHeight ||
      element.scrollWidth > element.clientWidth;
    if (overflows) element.tabIndex = 0;
    else element.removeAttribute('tabindex');
  };
  if (typeof ResizeObserver === 'undefined') {
    sync();
    return;
  }
  return observeResize([element], sync);
}
