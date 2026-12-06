import type { Dispatch, SetStateAction } from 'react';
import { useCallback } from 'react';
import type { SlideRoutes } from '../../presentation/routing.js';
import type { DeckDefinition } from '../../presentation/types.js';

import type { View } from '../model.js';
import { columnOffset } from '../track.js';
import { measurePage, nextViews, syncFrontPage } from './helpers.js';
import type { Latest, PageFrame, SiteRefs } from './types.js';

export function usePageUpdate(
  deck: DeckDefinition,
  routes: SlideRoutes,
  refs: SiteRefs,
  latest: Latest,
  setViews: Dispatch<SetStateAction<readonly View[]>>,
) {
  return useCallback(() => {
    const { track, reduced, viewport, layouts } = latest.current;
    if (!viewport || (!reduced && !track)) return;
    const y = -refs.trackElement.current!.getBoundingClientRect().top;
    if (track?.column && refs.columnElement.current) {
      refs.columnElement.current.style.transform = `translate3d(0, ${-columnOffset(track, y)}px, 0)`;
    }
    const frame: PageFrame = { reduced, track, viewport, layouts, y };
    const next = deck.slides.map(
      (slide, index): View => measurePage(refs, slide, index, frame),
    );
    syncFrontPage(next, refs, deck, routes);
    setViews((current) => nextViews(current, next));
  }, [deck, refs, routes, latest, setViews]);
}
