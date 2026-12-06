import type { ReactNode } from 'react';
import { useI18n } from '../i18n/context.js';
import type { DeckDefinition } from '../presentation/types.js';
import type { ConsoleTimer } from '../presentation/useTimer.js';
import { Clock } from './Clock.js';

/* Top bar: the deck title, the clock, and the host's controls. */
type HeaderProps = Readonly<{
  deck: DeckDefinition;
  timer: ConsoleTimer;
  audienceHref?: string;
  onOpenAudience: () => void;
  header?: ReactNode;
}>;

/* The audience button, and any controls the page adds (such as a sign-out form). */
function SessionControls(
  props: Pick<HeaderProps, 'audienceHref' | 'onOpenAudience' | 'header'>,
) {
  const { audienceHref, onOpenAudience, header } = props;
  const { t } = useI18n();
  return (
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
  );
}

export function ConsoleHeader(props: HeaderProps) {
  const { deck, timer, audienceHref, onOpenAudience, header } = props;
  const { t } = useI18n();
  return (
    <header className="presenter-header">
      <div className="presenter-heading">
        <span className="presenter-eyebrow">{t('presenter.eyebrow')}</span>
        <h1>{deck.title}</h1>
      </div>
      <Clock timer={timer} />
      <SessionControls
        audienceHref={audienceHref}
        onOpenAudience={onOpenAudience}
        header={header}
      />
    </header>
  );
}
