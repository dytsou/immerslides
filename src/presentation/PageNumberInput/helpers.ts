import type { KeyboardEvent as ReactKeyboardEvent } from 'react';

/* Returns the field to the current page's number when the viewer leaves it. */
export function showCurrentPage(input: HTMLInputElement, index: number) {
  input.value = String(index + 1).padStart(2, '0');
}

/* Escape leaves the field without jumping. */
export function blurOnEscape(event: ReactKeyboardEvent<HTMLInputElement>) {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.currentTarget.blur();
}
