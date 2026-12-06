import { useI18n } from '../../i18n/context/index.js';
import type { NavigatorProps } from './types.js';

/* The outline and thumbnails switch. */
export function ViewChoices({
  view,
  onViewChange,
}: Pick<NavigatorProps, 'view' | 'onViewChange'>) {
  const { t } = useI18n();
  return (
    <fieldset className="navigator-view" aria-label={t('navigator.view')}>
      <button
        type="button"
        aria-pressed={view === 'outline'}
        onClick={() => onViewChange('outline')}
      >
        {t('navigator.outline')}
      </button>
      <button
        type="button"
        aria-pressed={view === 'thumbnails'}
        onClick={() => onViewChange('thumbnails')}
      >
        {t('navigator.thumbnails')}
      </button>
    </fieldset>
  );
}
