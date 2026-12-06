import { useCallback } from 'react';

import { useI18n } from '../../i18n/context/index.js';
import { usePlayback } from '../context/index.js';
import { openPresenterWindow } from './helpers.js';
import { usePresenterWatch } from './usePresenterWatch.js';
import { usePresenterWindow } from './usePresenterWindow.js';

export function usePresenter(onFeedback: (message: string) => void) {
  const { deck } = usePlayback();
  const { locale, t } = useI18n();
  const { owned, presenter, setPresenter, forget } = usePresenterWindow(deck);
  const open = useCallback(() => {
    if (owned.current && !owned.current.window.closed) {
      owned.current.window.focus();
      return;
    }
    const next = openPresenterWindow(
      t('presenter.title', { deck: deck.title }),
      locale,
    );
    if (!next) {
      onFeedback(t('presenter.popupBlocked'));
      return;
    }
    owned.current = next;
    setPresenter(next);
    onFeedback('');
    next.window.focus();
  }, [owned, setPresenter, deck.title, locale, onFeedback, t]);
  usePresenterWatch(presenter, forget);
  return { open, presenterWindow: presenter };
}
