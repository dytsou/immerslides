import { ArrowLeft, ChevronFirst } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';

import { IconButton } from '../IconButton/index.js';
import type { PlaybackRuntime } from '../types.js';

export function StepBack({ runtime }: Readonly<{ runtime: PlaybackRuntime }>) {
  const { index, state, actions } = runtime;
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={t('toolbar.previousSlide')}
        secondary
        onClick={actions.previousSlide}
        disabled={index === 0}
      >
        <ChevronFirst size={20} />
      </IconButton>
      <IconButton
        label={t('toolbar.previousStep')}
        onClick={actions.previous}
        disabled={index === 0 && state.step === 0}
      >
        <ArrowLeft size={22} />
      </IconButton>
    </>
  );
}
