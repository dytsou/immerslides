import { useI18n } from '../../i18n/context/index.js';
import { Clock } from '../Clock.js';
import { SessionControls } from './SessionControls.js';
import type { HeaderProps } from './types.js';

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
