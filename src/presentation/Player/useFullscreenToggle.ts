import type { RefObject } from 'react';
import { useCallback } from 'react';
import type { Translate } from './types.js';

export function useFullscreenToggle(
  player: RefObject<HTMLDivElement | null>,
  t: Translate,
  setFeedback: (message: string) => void,
) {
  return useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.current!.requestFullscreen();
    } catch {
      setFeedback(t('feedback.fullscreen'));
    }
  }, [player, setFeedback, t]);
}
