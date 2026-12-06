import { useI18n } from '../../i18n/context/index.js';
import { Modal } from '../Modal/index.js';
import { PlayerHelp } from '../PlayerHelp/index.js';
import type { DeckDefinition, PresentationActions } from '../types.js';
import type { Dialogs } from './useDialogs.js';

export function HelpDialog({
  deck,
  actions,
  dialogs,
}: Readonly<{
  deck: DeckDefinition;
  actions: PresentationActions;
  dialogs: Dialogs;
}>) {
  const { t } = useI18n();
  return (
    <Modal title={t('help.title')} onClose={dialogs.closeHelp}>
      <PlayerHelp
        deck={deck}
        onRestart={() => {
          actions.restart();
          dialogs.closeHelp();
        }}
      />
    </Modal>
  );
}
