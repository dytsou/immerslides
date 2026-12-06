import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import { usePlayback } from '../context/index.js';
import { SlideNavigator } from '../SlideNavigator/index.js';
import type { PlayerControlsProps, SlideNavigatorProps } from '../types.js';
import { SlideMarksContext } from './helpers.js';
import { MarkCount } from './MarkCount.js';
import { useMarksState } from './useMarksState.js';
import { useSlideMarks } from './useSlideMarks.js';

/** Use as the deck's `Provider`. It holds the marks for one playback. */
export function SlideMarksProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { state } = usePlayback();
  const value = useMarksState(state.generation);
  return (
    <SlideMarksContext.Provider value={value}>
      {children}
    </SlideMarksContext.Provider>
  );
}
export function SlideMarkControls(props: PlayerControlsProps) {
  const { slide, openNavigator } = props;
  const { t } = useI18n();
  const { marked, toggle } = useSlideMarks();
  return (
    <div className="immerslides-mark-controls">
      <button
        type="button"
        className="immerslides-mark-toggle"
        aria-label={t('marks.toggle')}
        aria-pressed={marked.has(slide.id)}
        title={t('marks.toggleTitle')}
        onClick={() => toggle(slide.id)}
      >
        <Star
          size={20}
          aria-hidden="true"
          fill={marked.has(slide.id) ? 'currentColor' : 'none'}
        />
      </button>
      <MarkCount count={marked.size} openNavigator={openNavigator} />
    </div>
  );
}
/** Use as the deck's `Navigator`. It is SlideNavigator wired to the marks. */
export function SlideMarkNavigator(props: Readonly<SlideNavigatorProps>) {
  const { marked, toggle } = useSlideMarks();
  return (
    <SlideNavigator {...props} markedSlides={marked} onToggleMark={toggle} />
  );
}

export type { SlideMarkState } from './types.js';
export { useSlideMarks } from './useSlideMarks.js';
