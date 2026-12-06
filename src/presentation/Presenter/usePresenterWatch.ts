import { useEffect } from 'react';
import type { PresenterWindow } from './types.js';

/* Watches the popup. Forgets it once it closes, and closes it with the main window. */
export function usePresenterWatch(
  presenter: PresenterWindow | null,
  forget: (closing: PresenterWindow) => void,
) {
  useEffect(() => {
    if (!presenter) return;
    const closed = () => forget(presenter);
    const close = () => presenter.window.close();
    const check = window.setInterval(() => {
      if (presenter.window.closed) closed();
    }, 500);
    presenter.window.addEventListener('pagehide', closed);
    window.addEventListener('pagehide', close);
    return () => {
      window.clearInterval(check);
      presenter.window.removeEventListener('pagehide', closed);
      window.removeEventListener('pagehide', close);
      presenter.window.close();
    };
  }, [presenter, forget]);
}
