import { useI18n } from '../../i18n/context/index.js';
import type { PlayerControlsProps } from '../types.js';

/** Use as the deck's `Controls`, or render it inside your own controls. */
/* The count of marked pages. It opens the navigator at the marked ones. */
export function MarkCount({
  count,
  openNavigator,
}: Readonly<{
  count: number;
  openNavigator: PlayerControlsProps['openNavigator'];
}>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="immerslides-mark-count"
      aria-label={t('marks.count', { count })}
      title={t('marks.countTitle')}
      aria-haspopup="dialog"
      onClick={() => openNavigator('marked')}
    >
      {count}
    </button>
  );
}
