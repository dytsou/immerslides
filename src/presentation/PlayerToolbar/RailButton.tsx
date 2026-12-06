import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useI18n } from '../../i18n/context/index.js';
import { IconButton } from '../IconButton/index.js';

/* The chapter rail's toggle. It is absent when the deck does not let the viewer hide the rail. */
export function RailButton({
  railHidden,
  onToggleRail,
}: {
  railHidden: boolean;
  onToggleRail?: () => void;
}) {
  const { t } = useI18n();
  return onToggleRail ? (
    <IconButton
      label={t(railHidden ? 'toolbar.showChapters' : 'toolbar.hideChapters')}
      onClick={onToggleRail}
    >
      {railHidden ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
    </IconButton>
  ) : null;
}
