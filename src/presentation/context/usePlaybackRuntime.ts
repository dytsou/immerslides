import { useMemo } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import { localizeDeck } from '../../i18n/deck.js';
import { createSlideRoutes } from '../routing.js';
import type { PlaybackRuntime } from '../types.js';
import type { ProviderProps } from './types.js';
import { usePlaybackActions } from './usePlaybackActions.js';
import { usePlaybackState } from './usePlaybackState.js';
import { useSaveProgress } from './useSaveProgress.js';
import { useUrlSync } from './useUrlSync.js';

/* The playback for one deck: its state, its localized copy, and the actions that move it. */
export function usePlaybackRuntime(
  deck: ProviderProps['deck'],
  fresh: ProviderProps['fresh'],
  cue: ProviderProps['cue'],
): PlaybackRuntime {
  const routes = useMemo(() => createSlideRoutes(deck), [deck]);
  const { locale } = useI18n();
  const localized = useMemo(() => localizeDeck(deck, locale), [deck, locale]);
  const { controlled, state, dispatch } = usePlaybackState(deck, fresh, cue);
  useSaveProgress(controlled, deck.id, state, fresh);
  useUrlSync(deck, routes, controlled, state, dispatch);
  const actions = usePlaybackActions(controlled, dispatch);
  const index = deck.slides.findIndex((slide) => slide.id === state.slideId);
  return useMemo(
    () => ({
      deck: localized,
      state,
      slide: localized.slides[index],
      index,
      actions,
    }),
    [localized, state, index, actions],
  );
}
