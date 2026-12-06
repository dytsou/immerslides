import { X } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { DeckDefinition } from '../types.js';
import { PresenterClock } from './PresenterClock.js';

export function PresenterHeader({
  deck,
  popup,
}: Readonly<{
  deck: DeckDefinition;
  popup: Window;
}>) {
  const { t } = useI18n();
  return (
    <header className="presenter-header">
      <div className="presenter-heading">
        <span className="presenter-eyebrow">{t('presenter.eyebrow')}</span>
        <h1>{deck.title}</h1>
      </div>
      <PresenterClock />
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={t('presenter.close')}
        title={t('presenter.close')}
        onClick={() => popup.close()}
      >
        <X size={21} />
      </button>
    </header>
  );
}
