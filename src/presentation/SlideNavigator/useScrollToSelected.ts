import { useEffect, useRef } from 'react';
import type { SlideId } from '../types.js';
import type { NavigatorProps } from './types.js';

/* Keeps the selected page in view: opens its chapter and centers it in the list. */
export function useScrollToSelected(
  selectedId: SlideId,
  view: NavigatorProps['view'],
  filter: NavigatorProps['filter'],
) {
  const selected = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const button = selected.current;
    const container = list.current;
    if (!container) return;
    if (!button) {
      container.scrollTo({ top: 0 });
      return;
    }
    const chapter = button.closest<HTMLDetailsElement>('details');
    if (chapter) chapter.open = true;
    const target = button.closest('li')!.getBoundingClientRect();
    const viewport = container.getBoundingClientRect();
    container.scrollTo({
      top:
        container.scrollTop +
        target.top -
        viewport.top -
        (container.clientHeight - target.height) / 2,
    });
  }, [selectedId, view, filter]);
  return { selected, list };
}
