import { useMemo } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import { localizeDeck } from '../../i18n/deck.js';
import { createSlideRoutes } from '../../presentation/routing.js';
import { useReducedMotion } from '../../presentation/useReducedMotion.js';
import { MIN_SCALE } from '../model.js';
import type { SiteProps, SiteState } from './types.js';
import { usePageState } from './usePageState.js';
import { useSiteGeometry } from './useSiteGeometry.js';
import { useSiteRefs } from './useSiteRefs.js';

/* The site state for one deck: its language, its motion layout, its geometry, and its pages. */
export function useSiteView(
  props: Readonly<Omit<SiteProps, 'locale'>>,
): SiteState {
  const { deck: source, minScale = MIN_SCALE, motion: requested } = props;
  const systemReduced = useReducedMotion();
  const reduced = requested ? requested === 'reduced' : systemReduced;
  const { locale } = useI18n();
  // Links come from the source deck so they stay the same in every language.
  const deck = useMemo(() => localizeDeck(source, locale), [source, locale]);
  const routes = useMemo(() => createSlideRoutes(source), [source]);
  const refs = useSiteRefs();
  const geometry = useSiteGeometry(deck, refs);
  const pages = usePageState({ deck, routes, reduced, refs, geometry });
  return { ...geometry, ...pages, deck, routes, reduced, refs, minScale };
}
