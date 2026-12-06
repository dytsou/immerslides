import { useEffect } from 'react';

/* Listens for hash changes and back/forward, while the player owns its position. */
export function useHashListeners(enabled: boolean, navigate: () => void) {
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('popstate', navigate);
    window.addEventListener('hashchange', navigate);
    return () => {
      window.removeEventListener('popstate', navigate);
      window.removeEventListener('hashchange', navigate);
    };
  }, [enabled, navigate]);
}
