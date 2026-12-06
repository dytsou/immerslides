import { useI18n } from '../i18n/context.js';
import type {
  DeckDefinition,
  SlideDefinition,
  StageOverlayProps,
} from '../presentation/types.js';

export function chapterPosition(deck: DeckDefinition, slide: SlideDefinition) {
  const index = deck.slides.findIndex((item) => item.id === slide.id);
  return (deck.chapters ?? []).findLastIndex(
    (chapter) =>
      deck.slides.findIndex((item) => item.id === chapter.slideId) <= index,
  );
}

function railOpacity(index: number, current: number): number {
  if (index === current) return 1;
  return Math.abs(index - current) <= 1 ? 0.5 : 0.2;
}

type Chapter = NonNullable<DeckDefinition['chapters']>[number];
type Jump = StageOverlayProps['actions']['jump'];

/* One chapter on the rail: its number, and its title. Chapters far from the current one are dimmed. */
function RailItem(props: {
  chapter: Chapter;
  index: number;
  current: number;
  number: number | null;
  onJump?: Jump;
}) {
  const { chapter, index, current, number, onJump } = props;
  return (
    <li aria-current={index === current ? 'step' : undefined}>
      <button
        type="button"
        disabled={!onJump}
        tabIndex={onJump && Math.abs(index - current) <= 1 ? 0 : -1}
        onClick={() => onJump?.(chapter.slideId)}
      >
        <span
          className="immerslides-rail-label"
          style={{
            transform: `scale(${index === current ? 1 : 0.78})`,
            opacity: railOpacity(index, current),
          }}
        >
          {number !== null && <span>{String(number).padStart(2, '0')}</span>}
          <b>{chapter.title}</b>
        </span>
      </button>
    </li>
  );
}

/* Each numbered chapter counts up from 1. Unnumbered chapters have no number. */
function chapterNumbers(chapters: readonly Chapter[]) {
  let next = 0;
  return chapters.map((chapter) =>
    chapter.numbered === false ? null : ++next,
  );
}

/* The chapters, moved so the current one sits in the middle of the window. */
function RailList(props: {
  chapters: readonly Chapter[];
  current: number;
  numbers: (number | null)[];
  onJump?: Jump;
}) {
  const { chapters, current, numbers, onJump } = props;
  return (
    <ol style={{ transform: `translateY(${80 - current * 80}px)` }}>
      {chapters.map((chapter, index) => (
        <RailItem
          key={chapter.id}
          chapter={chapter}
          index={index}
          current={current}
          number={numbers[index]}
          onJump={onJump}
        />
      ))}
    </ol>
  );
}

export function ChapterRail(
  props: Readonly<{
    deck: DeckDefinition;
    slide: SlideDefinition;
    onJump?: Jump;
  }>,
) {
  const { deck, slide, onJump } = props;
  const { t } = useI18n();
  const chapters = deck.chapters ?? [];
  const current = chapterPosition(deck, slide);
  return (
    <nav className="immerslides-rail" aria-label={t('chapterRail.label')}>
      <div className="immerslides-rail-window">
        <RailList
          chapters={chapters}
          current={current}
          numbers={chapterNumbers(chapters)}
          onJump={onJump}
        />
      </div>
    </nav>
  );
}
