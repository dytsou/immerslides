import { useI18n } from '../i18n/context.js';
import type { SlideDefinition } from '../presentation/types.js';
import { JumpSelect } from './JumpSelect.js';

/* Bottom bar: the link status, previous and next, the jump picker, and the page count. */
export function ConsoleNavigation({
  linked,
  slides,
  slide,
  index,
  atStart,
  finished,
  onPrevious,
  onNext,
  onJump,
}: {
  linked: boolean;
  slides: readonly SlideDefinition[];
  slide: SlideDefinition;
  index: number;
  atStart: boolean;
  finished: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (slide: SlideDefinition) => void;
}) {
  const { t } = useI18n();
  return (
    <footer className="presenter-navigation">
      <span role="status">
        {linked ? t('console.linked') : t('console.notLinked')}
      </span>
      <div className="presenter-navigation-actions">
        <button
          type="button"
          className="presenter-button"
          onClick={onPrevious}
          disabled={atStart}
        >
          {t('presenter.previousStep')}
        </button>
        <JumpSelect slides={slides} value={String(slide.id)} onPick={onJump} />
        <output className="presenter-page-count" aria-live="off">
          {index + 1} / {slides.length}
        </output>
        <button
          type="button"
          className="presenter-button presenter-primary"
          onClick={onNext}
          disabled={finished}
        >
          {t('presenter.nextStep')}
        </button>
      </div>
    </footer>
  );
}
