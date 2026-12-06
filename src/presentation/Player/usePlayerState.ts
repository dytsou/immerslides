import { useEffect, useState } from 'react';
import { usePresenter } from '../Presenter/index.js';
import type { Runtime } from './types.js';
import { useChrome } from './useChrome.js';
import { useDialogs } from './useDialogs.js';
import { useRail } from './useRail.js';

/* Shared state of the player: dialogs, feedback, the rail, presenter, and the chrome. */
export function usePlayerState(runtime: Runtime) {
  const { deck, slide } = runtime;
  const dialogs = useDialogs();
  const [feedback, setFeedback] = useState('');
  const presenterEnabled = deck.presenter !== false;
  const rail = useRail(deck);
  const presenter = usePresenter(setFeedback);
  const [ready, setReady] = useState(false);
  const chrome = useChrome();
  useEffect(() => {
    setReady(true);
    document.title = `${slide.title} · ${deck.title} · immerslides`;
  }, [deck.title, slide.title]);
  return {
    dialogs,
    feedback,
    setFeedback,
    presenterEnabled,
    rail,
    presenter,
    ready,
    chrome,
  };
}
