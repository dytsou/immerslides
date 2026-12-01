import type { ReactNode } from 'react';
import { useI18n } from '../i18n/context.js';
import type { DeckDefinition } from '../presentation/types.js';
import type { ConsoleTimer } from '../presentation/useTimer.js';
import { Clock } from './Clock.js';

/* Top bar: the deck title, the clock, and the host's controls. */
export function ConsoleHeader({
  deck,
  timer,
  audienceHref,
  onOpenAudience,
  header,
}: Readonly<{
  deck: DeckDefinition;
  timer: ConsoleTimer;
  audienceHref?: string;
  onOpenAudience: () => void;
  header?: ReactNode;
}>) {
  const { t } = useI18n();
  return (
    <header className="presenter-header">
      <div className="presenter-heading">
        <span className="presenter-eyebrow">{t('presenter.eyebrow')}</span>
        <h1>{deck.title}</h1>
      </div>
      <Clock timer={timer} />
      <div className="presenter-session">
        {audienceHref && (
          <button
            type="button"
            className="presenter-button"
            onClick={onOpenAudience}
          >
            {t('console.openAudience')}
          </button>
        )}
        {header}
      </div>
    </header>
  );
}
