import { useI18n } from '../../i18n/context/index.js';
import { SlidePreview } from '../SlidePreview/index.js';
import type { NextProps } from './types.js';

/* The next step's preview and title, or the end message when there is no next step. */
export function NextContent(props: NextProps) {
  const { deck, next, nextSlide, finished } = props;
  const { t } = useI18n();
  return finished ? (
    <div className="presenter-end">
      <strong>{t('presenter.ended')}</strong>
      <p>{t('presenter.endedCopy')}</p>
    </div>
  ) : (
    <>
      <SlidePreview deck={deck} slideId={next.slideId} step={next.step} />
      <h3 className="presenter-slide-title">{nextSlide.title}</h3>
    </>
  );
}
