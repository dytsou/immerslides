import { useMemo } from 'react';

import type { SlideRoutes } from '../../presentation/routing.js';
import type { DeckDefinition } from '../../presentation/types.js';
import { pageActions } from './helpers.js';
import type { GoTo, Latest } from './types.js';

export function usePresentationActions(
  deck: DeckDefinition,
  routes: SlideRoutes,
  scrollToPage: (index: number, step: number, behavior: ScrollBehavior) => void,
  latest: Latest,
) {
  return useMemo(() => {
    const go: GoTo = (target, step) => {
      if (target < 0 || target >= deck.slides.length) return;
      scrollToPage(target, step, latest.current.reduced ? 'instant' : 'smooth');
    };
    return deck.slides.map((_, index) =>
      pageActions(deck, routes, index, go, latest),
    );
  }, [deck, routes, scrollToPage, latest]);
}
