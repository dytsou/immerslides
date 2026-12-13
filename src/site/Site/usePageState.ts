import { useState } from 'react';
import {
  useHashNavigation,
  useManualScrollRestoration,
  useScrollRest,
  useScrollUpdates,
  useSnapToPage,
} from '../hooks.js';
import { initialViews } from './helpers.js';
import { useEntryScroll } from './useEntryScroll.js';
import { useLatest } from './useLatest.js';
import { usePageScroll } from './usePageScroll.js';
import { usePageUpdate } from './usePageUpdate.js';
import { usePresentationActions } from './usePresentationActions.js';
import { useScrollToHash } from './useScrollToHash.js';
import type { PageStateArgs } from './useSiteGeometry.js';

export function usePageState(args: PageStateArgs) {
  const { deck, routes, reduced, refs, geometry } = args;
  const { viewport, layouts, measured, track } = geometry;
  const [views, setViews] = useState(() => initialViews(deck, reduced));
  const [ready, setReady] = useState(false);
  const latest = useLatest({ track, reduced, views, layouts, viewport });
  const { pageTop, scrollToPage } = usePageScroll(refs, latest);
  const update = usePageUpdate(deck, routes, refs, latest, setViews);
  const scrollToHash = useScrollToHash(deck, routes, scrollToPage, update);
  useEntryScroll({
    refs,
    layouts,
    measured,
    track,
    reduced,
    pageTop,
    scrollToHash,
    update,
    setReady,
  });
  useScrollUpdates(update);
  useManualScrollRestoration();
  useHashNavigation(scrollToHash);
  useSnapToPage(ready && !reduced ? track : null, refs.trackElement);
  useScrollRest(refs.root);
  const actions = usePresentationActions(deck, routes, scrollToPage, latest);
  return { views, ready, actions };
}
