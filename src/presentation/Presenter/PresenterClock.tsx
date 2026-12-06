import { useI18n } from '../../i18n/context/index.js';

import { useTimer } from '../useTimer.js';

import { TimerButtons } from './TimerButtons.js';

export function PresenterClock() {
  const { t } = useI18n();
  const timer = useTimer();
  return (
    <div className="presenter-clock">
      <div>
        <span className="presenter-eyebrow">
          {timer.running ? t('presenter.elapsed') : t('presenter.paused')}
        </span>
        <output
          role="timer"
          aria-label={t('presenter.elapsed')}
          aria-live="off"
        >
          {timer.time}
        </output>
      </div>
      <TimerButtons timer={timer} />
    </div>
  );
}
