import { useMemo, useReducer } from 'react';
import { cueState, initialState, readProgress, reduce } from '../state.js';
import type { DeckDefinition, NavigationAction, PlayerCue } from '../types.js';
import type { PlaybackState } from './types.js';

import { useResumeAfterCue } from './useResumeAfterCue.js';

/* Two kinds of player. Uncontrolled (no cue): the player owns its position, which it takes from the
   URL and the saved progress, moves with its actions, and writes back to the URL. Controlled (a cue):
   the position is the cue, and the player does none of that. Its actions do nothing, it does not
   read or write the URL, and it does not save progress, so the viewer's own progress is kept. */
export function usePlaybackState(
  deck: DeckDefinition,
  fresh: boolean,
  cue: PlayerCue | undefined,
) {
  const controlled = cue !== undefined;
  const cueSlideId = cue?.slideId;
  const cueStep = cue?.step;
  const [own, dispatch] = useReducer(
    (state: PlaybackState, action: NavigationAction) =>
      reduce(deck, state, action),
    null,
    () => (controlled ? initialState(deck) : readProgress(deck, fresh)),
  );
  const state = useMemo(
    () =>
      cueSlideId === undefined || cueStep === undefined
        ? own
        : cueState(deck, { slideId: cueSlideId, step: cueStep }),
    [own, deck, cueSlideId, cueStep],
  );
  useResumeAfterCue(controlled, state, dispatch);
  return { controlled, state, dispatch };
}
