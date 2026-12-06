import { useEffect } from 'react';

/* While a session is held, `P` opens the console in its window, unless the viewer is typing. */
export function useConsoleShortcut(api: string, enabled: boolean) {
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
