import { useEffect } from 'react';
import { handleKey } from './helpers.js';
import type { PlayerKeys } from './types.js';
import { useLatest } from './useLatest.js';

/* The listener is attached once and reads the newest keys each time a key is pressed. */
export function usePlayerKeys(keys: PlayerKeys) {
  const latest = useLatest(keys);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => handleKey(event, latest.current);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [latest]);
}
