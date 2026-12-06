import { Star } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { MarkProps } from './types.js';

export function MarkButton(props: Readonly<MarkProps>) {
  const { slide, index, marked, filter, markedFilter, onToggle } = props;
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="navigator-mark"
      aria-pressed={marked.has(slide.id)}
      aria-label={
        marked.has(slide.id)
          ? t('navigator.unmark', { title: slide.title, page: index + 1 })
          : t('navigator.mark', { title: slide.title, page: index + 1 })
      }
      onClick={() => {
        if (filter === 'marked') markedFilter.current?.focus();
        onToggle(slide.id);
      }}
    >
      <Star
        size={18}
        aria-hidden="true"
        fill={marked.has(slide.id) ? 'currentColor' : 'none'}
      />
    </button>
  );
}
