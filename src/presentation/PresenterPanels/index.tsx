import { useI18n } from '../../i18n/context/index.js';
import { SlidePreview } from '../SlidePreview/index.js';
import type { SlideDefinition } from '../types.js';
import { NextContent } from './NextContent.js';
import { NextHeading } from './NextHeading.js';
import type { CurrentProps, NextProps } from './types.js';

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

export type { PanelCue } from './types.js';
