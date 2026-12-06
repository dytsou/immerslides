import { ArrowRight, ChevronLast } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';

import { IconButton } from '../IconButton/index.js';
import type { PlaybackRuntime } from '../types.js';

export function StepForward({
  runtime,
}: Readonly<{ runtime: PlaybackRuntime }>) {
  const { deck, state, slide, index, actions } = runtime;
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={t('toolbar.nextStep')}
        onClick={actions.next}
        disabled={
          index === deck.slides.length - 1 && state.step === slide.steps - 1
        }
      >
        <ArrowRight size={22} />
      </IconButton>
      <IconButton
        label={t('toolbar.nextSlide')}
        secondary
        onClick={actions.nextSlide}
        disabled={index === deck.slides.length - 1}
      >
        <ChevronLast size={20} />
      </IconButton>
    </>
  );
}
