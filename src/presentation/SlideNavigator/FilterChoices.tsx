import type { RefObject } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import type { NavigatorProps } from './types.js';

/* The all and marked filter. */
export function FilterChoices({
  filter,
  onFilterChange,
  markedFilter,
}: Pick<NavigatorProps, 'filter' | 'onFilterChange'> & {
  markedFilter: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useI18n();
  return (
    <fieldset className="navigator-view" aria-label={t('navigator.filter')}>
      <button
        type="button"
        aria-pressed={filter === 'all'}
        onClick={() => onFilterChange('all')}
      >
        {t('navigator.all')}
      </button>
      <button
        ref={markedFilter}
        type="button"
        aria-pressed={filter === 'marked'}
        onClick={() => onFilterChange('marked')}
      >
        {t('navigator.marked')}
      </button>
    </fieldset>
  );
}
