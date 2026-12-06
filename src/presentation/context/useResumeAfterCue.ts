import type { Dispatch } from 'react';
import { useEffect, useRef } from 'react';

import type { NavigationAction } from '../types.js';
import type { PlaybackState } from './types.js';

/* Leaving controlled mode resumes from the cue's position, so the player does not jump back to
   wherever its own state was before the cue. Entering it needs nothing: the cue takes over. */
export function useResumeAfterCue(
  controlled: boolean,
  state: PlaybackState,
  dispatch: Dispatch<NavigationAction>,
) {
  const shown = useRef(state);
  const wasControlled = useRef(controlled);
  useEffect(() => {
    if (controlled) {
      shown.current = state;
    } else if (wasControlled.current) {
      dispatch({
        type: 'navigate',
        target: { slideId: shown.current.slideId, step: shown.current.step },
      });
    }
    wasControlled.current = controlled;
  }, [controlled, state, dispatch]);
}
