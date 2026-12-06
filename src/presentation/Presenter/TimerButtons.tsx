import { Pause, Play, RotateCcw } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { Timer } from './types.js';

export function TimerButtons({ timer }: Readonly<{ timer: Timer }>) {
  const { t } = useI18n();
  return (
    <>
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={
          timer.running ? t('presenter.pauseTimer') : t('presenter.resumeTimer')
        }
        title={
          timer.running ? t('presenter.pauseTimer') : t('presenter.resumeTimer')
        }
        onClick={timer.toggle}
      >
        {timer.running ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={t('presenter.resetTimer')}
        title={t('presenter.resetTimer')}
        onClick={timer.reset}
      >
        <RotateCcw size={18} />
      </button>
    </>
  );
}
