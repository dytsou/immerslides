import { useEffect } from 'react';
import { getNavigationAction } from '../keyboard.js';
import type { PresentationActions } from '../types.js';

/* Keys pressed in the presenter window move the audience's page too. */
export function usePopupKeys(popup: Window, actions: PresentationActions) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.repeat ||
        event.defaultPrevented
      )
        return;
      const target = event.target as Element | null;
      if (
        target?.closest?.(
          'input,textarea,select,[contenteditable]:not([contenteditable="false"])',
        ) ||
        (event.key === ' ' && target?.closest?.('button,a'))
      )
        return;
      const action = getNavigationAction(event.key, actions);
      if (action) {
        event.preventDefault();
        action();
      }
    };
    popup.addEventListener('keydown', onKey);
    return () => popup.removeEventListener('keydown', onKey);
  }, [popup, actions]);
}
