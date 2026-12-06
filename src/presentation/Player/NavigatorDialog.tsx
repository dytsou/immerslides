import { useI18n } from '../../i18n/context/index.js';
import { Modal } from '../Modal/index.js';
import { SlideNavigator } from '../SlideNavigator/index.js';
import type { NavigatorDialogProps } from './useDialogs.js';

export function NavigatorDialog(props: Readonly<NavigatorDialogProps>) {
  const { deck, slideId, actions, dialogs } = props;
  const { t } = useI18n();
  const Navigator = deck.Navigator ?? SlideNavigator;
  return (
    <Modal
      title={t('navigator.title')}
      className="slide-navigator-modal"
      onClose={dialogs.closeMenu}
    >
      <Navigator
        deck={deck}
        selectedId={slideId}
        view={dialogs.menuView}
        onViewChange={dialogs.setMenuView}
        filter={dialogs.menuFilter}
        onFilterChange={dialogs.setMenuFilter}
        onSelect={(id) => {
          actions.jump(id);
          dialogs.closeMenu();
        }}
      />
    </Modal>
  );
}
