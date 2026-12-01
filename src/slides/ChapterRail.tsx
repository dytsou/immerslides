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

export function ChapterRail({
  deck,
  slide,
  onJump,
}: Readonly<{
  deck: DeckDefinition;
  slide: SlideDefinition;
  onJump?: StageOverlayProps['actions']['jump'];
}>) {
  const { t } = useI18n();
  const chapters = deck.chapters ?? [];
  const current = chapterPosition(deck, slide);
  let next = 0;
  const numbers = chapters.map((chapter) =>
    chapter.numbered === false ? null : ++next,
  );
  return (
    <nav className="immerslides-rail" aria-label={t('chapterRail.label')}>
      <div className="immerslides-rail-window">
        <ol style={{ transform: `translateY(${80 - current * 80}px)` }}>
          {chapters.map((chapter, index) => (
            <li
              key={chapter.id}
              aria-current={index === current ? 'step' : undefined}
            >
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
                  {numbers[index] !== null && (
                    <span>{String(numbers[index]).padStart(2, '0')}</span>
                  )}
                  <b>{chapter.title}</b>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
