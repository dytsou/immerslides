import { useCallback, useEffect, useRef, useState } from 'react';
import type { DeckDefinition } from '../types.js';

import type { PresenterWindow } from './types.js';

/* The popup the presenter owns, and the state that renders it. Closes the popup on unmount. */
export function usePresenterWindow(deck: DeckDefinition) {
  const owned = useRef<PresenterWindow | null>(null);
  const [presenter, setPresenter] = useState<PresenterWindow | null>(null);
  const forget = useCallback((closing: PresenterWindow) => {
    if (owned.current === closing) owned.current = null;
    setPresenter((current) => (current === closing ? null : current));
  }, []);
  useEffect(
    () => () => {
      owned.current?.window.close();
      owned.current = null;
      setPresenter(null);
    },
    [deck],
  );
  return { owned, presenter, setPresenter, forget };
}
