import { useI18n } from '../../i18n/context/index.js';
import { useReducedMotion } from '../useReducedMotion.js';
import type { LiveSlideProps } from './types.js';
import { useLiveSlide } from './useLiveSlide.js';

export function LiveSlide(props: Readonly<LiveSlideProps>) {
  const { deck, point, frozen, active, actions } = props;
  const reducedMotion = useReducedMotion();
  const { locale } = useI18n();
  const { slide, entranceFrozen } = useLiveSlide(deck, point, frozen);
  return (
    <deck.RenderSlide
      slide={slide}
      step={point.step}
      mode="playback"
      active={active}
      still={!active || entranceFrozen || reducedMotion}
      reducedMotion={reducedMotion}
      locale={locale}
      actions={actions}
    />
  );
}
