import { Star } from 'lucide-react';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useI18n } from '../i18n/context.js';
import { usePlayback } from './context.js';
import { SlideNavigator } from './SlideNavigator.js';
import type {
  PlayerControlsProps,
  SlideId,
  SlideNavigatorProps,
} from './types.js';

/* Slide marks (a star icon) for the player. The three pieces fill the deck's extension points:
     Provider  <- SlideMarksProvider
     Controls  <- SlideMarkControls   (the star for this slide, and the count that opens "Marked")
     Navigator <- SlideMarkNavigator  (a star on each slide, and the "Marked" filter)
   Marks live in memory for one playback. They clear when the playback restarts
   (state.generation changes), and a reload clears them too. */

export type SlideMarkState = {
  marked: ReadonlySet<SlideId>;
  toggle: (id: SlideId) => void;
};

const SlideMarksContext = createContext<SlideMarkState | null>(null);

/** The marks of the nearest SlideMarksProvider, for custom controls. */
export function useSlideMarks(): SlideMarkState {
  const marks = useContext(SlideMarksContext);
  if (!marks) {
    throw new Error('useSlideMarks must be used inside SlideMarksProvider.');
  }
  return marks;
}

/** Use as the deck's `Provider`. It holds the marks for one playback. */
export function SlideMarksProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { state } = usePlayback();
  const [marked, setMarked] = useState<ReadonlySet<SlideId>>(() => new Set());

  useEffect(() => {
    setMarked(new Set());
  }, [state.generation]);

  const toggle = useCallback(
    (id: SlideId) =>
      setMarked((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  const value = useMemo(() => ({ marked, toggle }), [marked, toggle]);
  return (
    <SlideMarksContext.Provider value={value}>
      {children}
    </SlideMarksContext.Provider>
  );
}

/** Use as the deck's `Controls`, or render it inside your own controls. */
/* The count of marked pages. It opens the navigator at the marked ones. */
function MarkCount({
  count,
  openNavigator,
}: {
  count: number;
  openNavigator: PlayerControlsProps['openNavigator'];
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="immerslides-mark-count"
      aria-label={t('marks.count', { count })}
      title={t('marks.countTitle')}
      aria-haspopup="dialog"
      onClick={() => openNavigator('marked')}
    >
      {count}
    </button>
  );
}

export function SlideMarkControls(props: PlayerControlsProps) {
  const { slide, openNavigator } = props;
  const { t } = useI18n();
  const { marked, toggle } = useSlideMarks();
  const isMarked = marked.has(slide.id);
  return (
    <div className="immerslides-mark-controls">
      <button
        type="button"
        className="immerslides-mark-toggle"
        aria-label={t('marks.toggle')}
        aria-pressed={isMarked}
        title={t('marks.toggleTitle')}
        onClick={() => toggle(slide.id)}
      >
        <Star
          size={20}
          aria-hidden="true"
          fill={isMarked ? 'currentColor' : 'none'}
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
