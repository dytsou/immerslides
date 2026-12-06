import { useCallback, useMemo, useState } from 'react';
import type { SlideRoutes } from '../../presentation/routing.js';
import type { DeckDefinition } from '../../presentation/types.js';
import { useViewport } from '../hooks.js';

import type { Layout } from '../model.js';

import { buildTrack, mergeLayout } from './helpers.js';
import type { SiteRefs } from './types.js';

export function useSiteGeometry(deck: DeckDefinition, refs: SiteRefs) {
  const viewport = useViewport(refs.probe, refs.trackElement);
  const [layouts, setLayouts] = useState<readonly (Layout | null)[]>(() =>
    deck.slides.map(() => null),
  );
  const measured = layouts.every((layout) => layout !== null);
  const onLayout = useCallback(
    (index: number, layout: Layout) =>
      setLayouts((current) => mergeLayout(current, index, layout)),
    [],
  );
  const track = useMemo(
    () => (viewport && measured ? buildTrack(deck, layouts, viewport) : null),
    [deck, layouts, measured, viewport],
  );
  return { viewport, layouts, measured, track, onLayout };
}

export type SiteGeometry = ReturnType<typeof useSiteGeometry>;

export type PageStateArgs = {
  deck: DeckDefinition;
  routes: SlideRoutes;
  reduced: boolean;
  refs: SiteRefs;
  geometry: SiteGeometry;
};
