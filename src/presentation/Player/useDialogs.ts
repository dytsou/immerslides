import { useCallback, useState } from 'react';

import type {
  DeckDefinition,
  NavigatorFilter,
  PresentationActions,
  SlideId,
} from '../types.js';

import { useNavigatorView } from './useNavigatorView.js';

export function useDialogs() {
  const [menu, setMenu] = useState(false);
  const [menuFilter, setMenuFilter] = useState<NavigatorFilter>('all');
  const [menuView, setMenuView] = useNavigatorView();
  const [help, setHelp] = useState(false);
  const openNavigator = useCallback((filter?: NavigatorFilter) => {
    if (filter !== undefined) setMenuFilter(filter);
    setMenu(true);
  }, []);
  const closeMenu = useCallback(() => setMenu(false), []);
  const closeHelp = useCallback(() => setHelp(false), []);
  return {
    menu,
    menuFilter,
    setMenuFilter,
    menuView,
    setMenuView,
    help,
    setHelp,
    openNavigator,
    closeMenu,
    closeHelp,
  };
}

export type Dialogs = ReturnType<typeof useDialogs>;

export type NavigatorDialogProps = {
  deck: DeckDefinition;
  slideId: SlideId;
  actions: PresentationActions;
  dialogs: Dialogs;
};
