import { useEffect } from 'react';

/* While following, every key is swallowed except Escape and F (fullscreen). */
export function useQuietKeys() {
  useEffect(() => {
    document.documentElement.dataset.follow = '';
    const swallow = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key.toLowerCase() === 'f') return;
      event.preventDefault();
    };
    window.addEventListener('keydown', swallow, { capture: true });
    return () => {
      delete document.documentElement.dataset.follow;
      window.removeEventListener('keydown', swallow, { capture: true });
    };
  }, []);
}
