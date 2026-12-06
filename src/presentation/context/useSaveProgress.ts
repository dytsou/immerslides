import { useEffect } from 'react';
import { progressKey } from '../state.js';
import type { PlaybackState } from './types.js';

export function useSaveProgress(
  controlled: boolean,
  deckId: string,
  state: PlaybackState,
  fresh: boolean,
) {
  useEffect(() => {
    if (controlled) return;
    try {
      sessionStorage.setItem(progressKey(deckId), JSON.stringify(state));
    } catch {}
  }, [controlled, deckId, state, fresh]);
}
