import type { DeckDefinition } from 'immerslides';
import { getSlideHref } from 'immerslides';

import { useEffect } from 'react';
import type { RoomCue } from '../state.js';

/* The address names the cue, so a reload or a shared link lands on it. replaceState writes no history
   entry and fires no hashchange, so the player (which ignores its URL while controlled) is not moved. */
export function useAddressFollowsCue(deck: DeckDefinition, cue: RoomCue) {
  useEffect(() => {
    const href = getSlideHref(deck, cue.slideId, cue.step);
    if (location.hash === href) return;
    const url = new URL(location.href);
    url.hash = href;
    history.replaceState(history.state, '', url);
  }, [deck, cue.slideId, cue.step]);
}
