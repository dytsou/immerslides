import type { Dispatch } from 'react';
import { useCallback, useMemo } from 'react';
import type { NavigationAction } from '../types.js';

export function usePlaybackActions(
  controlled: boolean,
  dispatch: Dispatch<NavigationAction>,
) {
  const act = useCallback(
    (action: NavigationAction) => {
      if (!controlled) dispatch(action);
    },
    [controlled, dispatch],
  );
  return useMemo(
    () => ({
      next: () => act({ type: 'next' }),
      previous: () => act({ type: 'previous' }),
      nextSlide: () => act({ type: 'nextSlide' }),
      previousSlide: () => act({ type: 'previousSlide' }),
      jump: (id: string | number) => act({ type: 'jump', id }),
      restart: () => act({ type: 'restart' }),
    }),
    [act],
  );
}
