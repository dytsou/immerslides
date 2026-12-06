import { useCallback } from 'react';

import type { SlideRoutes } from '../../presentation/routing.js';
import type { DeckDefinition } from '../../presentation/types.js';

import { parseSiteHash } from '../href.js';

export function useScrollToHash(
  deck: DeckDefinition,
  routes: SlideRoutes,
  scrollToPage: (index: number, step: number, behavior: ScrollBehavior) => void,
  update: () => void,
) {
  return useCallback(
    (hash: string) => {
      const target = parseSiteHash(routes, hash);
      const index = target
        ? deck.slides.findIndex((slide) => slide.id === target.slideId)
        : 0;
      scrollToPage(index, target?.step ?? 0, 'instant');
      update();
    },
    [deck, routes, scrollToPage, update],
  );
}
