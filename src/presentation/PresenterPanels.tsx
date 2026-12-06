import { useI18n } from '../i18n/context.js';
import { SlidePreview } from './SlidePreview.js';
import type { DeckDefinition, SlideDefinition, SlideId } from './types.js';

/* Panels shared by the built-in presenter and the presenter console. */

/** A slide and a step within it: where the deck is, or where it goes next. */
export type PanelCue = { slideId: SlideId; step: number };

/* The slide on screen now. */
type CurrentProps = Readonly<{
  deck: DeckDefinition;
  slide: SlideDefinition;
  index: number;
  total: number;
  cue: PanelCue;
}>;

export function CurrentPanel(props: CurrentProps) {
  const { deck, slide, index, total, cue } = props;
  const { t } = useI18n();
  return (
    <section
      className="presenter-panel presenter-current"
      aria-label={t('presenter.current')}
    >
      <div className="presenter-panel-heading">
        <h2>{t('presenter.current')}</h2>
        <span>
          {t('presenter.currentPosition', {
            page: index + 1,
            total,
            step: cue.step + 1,
            steps: slide.steps,
          })}
        </span>
      </div>
      <SlidePreview deck={deck} slideId={slide.id} step={cue.step} />
      <h3 className="presenter-slide-title">{slide.title}</h3>
    </section>
  );
}

/* The next step or slide. After the last one it says the talk is over. */
type NextProps = Readonly<{
  deck: DeckDefinition;
  next: PanelCue;
  nextIndex: number;
  nextSlide: SlideDefinition;
  finished: boolean;
}>;

/* The heading of the next panel, with the position of the next step. */
function NextHeading(props: NextProps) {
  const { next, nextIndex, nextSlide, finished } = props;
  const { t } = useI18n();
  return (
    <div className="presenter-panel-heading">
      <h2>{t('presenter.upNext')}</h2>
      {!finished && (
        <span>
          {t('presenter.nextPosition', {
            page: nextIndex + 1,
            step: next.step + 1,
            steps: nextSlide.steps,
          })}
        </span>
      )}
    </div>
  );
}

/* The next step's preview and title, or the end message when there is no next step. */
function NextContent(props: NextProps) {
  const { deck, next, nextSlide, finished } = props;
  const { t } = useI18n();
  if (finished)
    return (
      <div className="presenter-end">
        <strong>{t('presenter.ended')}</strong>
        <p>{t('presenter.endedCopy')}</p>
      </div>
    );
  return (
    <>
      <SlidePreview deck={deck} slideId={next.slideId} step={next.step} />
      <h3 className="presenter-slide-title">{nextSlide.title}</h3>
    </>
  );
}

export function NextPanel(props: NextProps) {
  const { t } = useI18n();
  return (
    <section
      className="presenter-panel presenter-next"
      aria-label={t('presenter.upNext')}
    >
      <NextHeading {...props} />
      <NextContent {...props} />
    </section>
  );
}

/* The speaker notes for the slide on screen. */
export function NotesPanel({ slide }: Readonly<{ slide: SlideDefinition }>) {
  const { t } = useI18n();
  return (
    <section
      className="presenter-panel presenter-notes"
      aria-label={t('presenter.notes')}
    >
      <div className="presenter-panel-heading">
        <h2>{t('presenter.notes')}</h2>
      </div>
      <p>{slide.notes || t('presenter.noNotes')}</p>
    </section>
  );
}
