import { useEffect, useState } from 'react';
import type { PresenterSession } from './types.js';

/** Whether this browser holds a valid presenter session. Rechecked when the tab regains focus. */
export function usePresenterSession(api: string): PresenterSession {
  const [session, setSession] = useState<PresenterSession>({
    authenticated: false,
  });
  useEffect(() => {
    let alive = true;
    const check = () =>
      fetch(`${api}/session`, { credentials: 'same-origin', cache: 'no-store' })
        .then((res) =>
          res.ok ? (res.json() as Promise<PresenterSession>) : null,
        )
        .catch(() => null)
        .then((next) => {
          if (alive) setSession(next ?? { authenticated: false });
        });
    void check();
    window.addEventListener('focus', check);
    return () => {
      alive = false;
      window.removeEventListener('focus', check);
    };
  }, [api]);
  return session;
}
