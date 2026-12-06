import { useCallback } from 'react';
import { positionOf } from '../track.js';
import type { Latest, SiteRefs } from './types.js';

export function usePageScroll(refs: SiteRefs, latest: Latest) {
  const pageTop = useCallback(
    (index: number, step: number) => {
      const { track, reduced } = latest.current;
      if (reduced || !track)
        return (
          refs.sections.current[index]!.getBoundingClientRect().top +
          window.scrollY
        );
      return (
        refs.trackElement.current!.getBoundingClientRect().top +
        window.scrollY +
        positionOf(track, index, step)
      );
    },
    [latest, refs],
  );
  const scrollToPage = useCallback(
    (index: number, step: number, behavior: ScrollBehavior) =>
      window.scrollTo({ top: pageTop(index, step), behavior }),
    [pageTop],
  );
  return { pageTop, scrollToPage };
}
