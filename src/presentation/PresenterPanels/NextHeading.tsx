import { useI18n } from '../../i18n/context/index.js';
import type { NextProps } from './types.js';

/* The heading of the next panel, with the position of the next step. */
export function NextHeading(props: NextProps) {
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
