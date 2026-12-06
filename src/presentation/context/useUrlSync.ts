import type { Dispatch } from 'react';
import { useCallback, useEffect, useRef } from 'react';
import type { SlideRoutes } from '../routing.js';
import { parseSlideHash } from '../routing.js';
import type { DeckDefinition, NavigationAction } from '../types.js';
import { syncUrl } from './helpers.js';
import type { NavigationState, PlaybackState } from './types.js';
import { useHashListeners } from './useHashListeners.js';

export function useUrlSync(
  deck: DeckDefinition,
  routes: SlideRoutes,
  controlled: boolean,
  state: PlaybackState,
  dispatch: Dispatch<NavigationAction>,
) {
  const navigation = useRef<NavigationState>({
    initialized: false,
    target: null,
  });
  const navigate = useCallback(() => {
    const target = parseSlideHash(routes, window.location.hash) ?? {
      slideId: deck.slides[0].id,
      step: 0,
    };
    navigation.current.target = target;
    dispatch({ type: 'navigate', target });
  }, [deck, routes, dispatch]);
  useHashListeners(!controlled, navigate);
  useEffect(() => {
    if (controlled) return;
    syncUrl(routes, state, navigation);
  }, [controlled, routes, state]);
}
