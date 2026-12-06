import { useI18n } from '../i18n/context/index.js';
import type { ConsoleTimer } from '../presentation/useTimer.js';

/* Elapsed time with pause and reset. */
export function Clock({ timer }: Readonly<{ timer: ConsoleTimer }>) {
  const { t } = useI18n();
  return (
    <div className="presenter-clock">
      <div>
        <span className="presenter-eyebrow">
          {timer.running ? t('presenter.elapsed') : t('presenter.paused')}
        </span>
        <output role="timer" aria-live="off">
          {timer.time}
        </output>
      </div>
      <button type="button" className="presenter-button" onClick={timer.toggle}>
        {timer.running ? t('presenter.pauseTimer') : t('presenter.resumeTimer')}
      </button>
      <button type="button" className="presenter-button" onClick={timer.reset}>
        {t('presenter.resetTimer')}
      </button>
    </div>
  );
}
