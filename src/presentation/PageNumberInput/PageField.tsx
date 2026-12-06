import { useI18n } from '../../i18n/context/index.js';
import { blurOnEscape, showCurrentPage } from './helpers.js';
import type { PageFieldProps } from './types.js';

/* The number field itself. It shows the current page and returns to it when the viewer leaves it. */
export function PageField(props: Readonly<PageFieldProps>) {
  const { deck, index, inputRef } = props;
  const { t } = useI18n();
  return (
    <input
      key={index}
      ref={inputRef}
      type="number"
      min={1}
      max={deck.slides.length}
      step={1}
      required
      defaultValue={String(index + 1).padStart(2, '0')}
      aria-label={t('page.label')}
      title={t('page.hint', { total: deck.slides.length })}
      style={{ width: `${Math.max(2, String(deck.slides.length).length)}ch` }}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={(event) => showCurrentPage(event.currentTarget, index)}
      onKeyDown={blurOnEscape}
    />
  );
}
