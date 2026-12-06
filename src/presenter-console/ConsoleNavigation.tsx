import { useI18n } from '../i18n/context.js';
import type { SlideDefinition } from '../presentation/types.js';
import { JumpSelect } from './JumpSelect.js';

type NavigationProps = Readonly<{
  linked: boolean;
  slides: readonly SlideDefinition[];
  slide: SlideDefinition;
  index: number;
  atStart: boolean;
  finished: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (slide: SlideDefinition) => void;
}>;

function PrevButton({
  atStart,
  onPrevious,
}: {
  atStart: boolean;
  onPrevious: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button"
      onClick={onPrevious}
      disabled={atStart}
    >
      {t('presenter.previousStep')}
    </button>
  );
}

function NextButton({
  finished,
  onNext,
}: {
  finished: boolean;
  onNext: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button presenter-primary"
      onClick={onNext}
      disabled={finished}
    >
      {t('presenter.nextStep')}
    </button>
  );
}

/* Bottom bar: the link status, previous and next, the jump picker, and the page count. */
export function ConsoleNavigation(props: NavigationProps) {
  const { linked, slides, slide, index } = props;
  const { t } = useI18n();
  return (
    <footer className="presenter-navigation">
      <output>{linked ? t('console.linked') : t('console.notLinked')}</output>
      <div className="presenter-navigation-actions">
        <PrevButton atStart={props.atStart} onPrevious={props.onPrevious} />
        <JumpSelect
          slides={slides}
          value={String(slide.id)}
          onPick={props.onJump}
        />
        <output className="presenter-page-count" aria-live="off">
          {index + 1} / {slides.length}
        </output>
        <NextButton finished={props.finished} onNext={props.onNext} />
      </div>
    </footer>
  );
}
