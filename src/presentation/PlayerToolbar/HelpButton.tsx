import { HelpCircle } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { PlayerToolbarProps } from './types.js';

export function HelpButton({
  helpButton,
  onOpenHelp,
}: Readonly<PlayerToolbarProps>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={t('toolbar.help')}
      title={t('toolbar.help')}
      ref={helpButton}
      onClick={onOpenHelp}
    >
      <HelpCircle size={20} />
    </button>
  );
}
