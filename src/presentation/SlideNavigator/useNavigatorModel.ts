import { useRef } from 'react';

import { useI18n } from '../../i18n/context/index.js';
import { groupSlides } from './helpers.js';
import type { NavigatorContext, NavigatorProps } from './types.js';
import { useScrollToSelected } from './useScrollToSelected.js';

/* The groups, scroll refs, and shared context that the navigator's parts use. */
export function useNavigatorModel(props: NavigatorProps) {
  const { t } = useI18n();
  const { selected, list } = useScrollToSelected(
    props.selectedId,
    props.view,
    props.filter,
  );
  const markedFilter = useRef<HTMLButtonElement>(null);
  const groups = groupSlides(
    props.deck,
    props.filter === 'marked' ? props.markedSlides : undefined,
    t('navigator.ungrouped'),
  );
  const context: NavigatorContext = { ...props, selected, markedFilter };
  return { t, groups, list, markedFilter, context };
}
