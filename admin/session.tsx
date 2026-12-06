import { useEffect, useState } from 'react';

export type PresenterSession = { authenticated: boolean; name?: string };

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

/* While a session is held, `P` opens the console in its window, unless the viewer is typing. */
function useConsoleShortcut(api: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'p' ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (
        (event.target as Element | null)?.closest?.(
          'input,textarea,select,[contenteditable]',
        )
      )
        return;
      window.open(`${api}/`, 'presenter-console');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [api, enabled]);
}

/** Opens the console in its own window. Renders nothing without a presenter session. With a
    session, `P` opens the console too, as the built-in presenter did. Turn the built-in presenter
    off with `presenter: false` on the deck, or its `P` shortcut stays. */
export function PresenterConsoleButton({
  api,
  name,
}: {
  api: string;
  name?: string;
}) {
  const session = usePresenterSession(api);
  const enabled = session.authenticated;
  useConsoleShortcut(api, enabled);
  if (!enabled) return null;
  const label = name
    ? `Presenter console (${name}, P)`
    : 'Presenter console (P)';
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      onClick={() => window.open(`${api}/`, 'presenter-console')}
    >
      Console
    </button>
  );
}
