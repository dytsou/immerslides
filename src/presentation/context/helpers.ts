import { createContext } from 'react';
import type { SlideRoutes } from '../routing.js';
import { slideHref } from '../routing.js';
import type { PlaybackRuntime } from '../types.js';
import type { NavigationState, PlaybackState } from './types.js';

export const Context = createContext<PlaybackRuntime | null>(null);

/* Writes the position into the URL. The first write, and a write that answers a URL change, replace
   the history entry instead of adding one. */
export function syncUrl(
  routes: SlideRoutes,
  state: PlaybackState,
  navigation: { current: NavigationState },
) {
  const href = slideHref(routes, state.slideId, state.step);
  const { initialized, target } = navigation.current;
  const fromUrl =
    target?.slideId === state.slideId && target.step === state.step;
  if (window.location.hash !== href) {
    const url = new URL(window.location.href);
    url.hash = href;
    window.history[!initialized || fromUrl ? 'replaceState' : 'pushState'](
      window.history.state,
      '',
      url,
    );
  }
  navigation.current = { initialized: true, target: null };
}
