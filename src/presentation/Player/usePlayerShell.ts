import { useRef } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import type { Runtime } from './types.js';
import { useFullscreenToggle } from './useFullscreenToggle.js';
import { usePlayerKeys } from './usePlayerKeys.js';
import { usePlayerState } from './usePlayerState.js';

export function usePlayerShell(runtime: Runtime) {
  const player = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const state = usePlayerState(runtime);
  const menuButton = useRef<HTMLButtonElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);
  const pageInput = useRef<HTMLInputElement>(null);
  const toggleFullscreen = useFullscreenToggle(player, t, state.setFeedback);
  usePlayerKeys({
    actions: runtime.actions,
    open: state.dialogs.menu || state.dialogs.help,
    presenterEnabled: state.presenterEnabled,
    openPresenter: state.presenter.open,
    openNavigator: state.dialogs.openNavigator,
    toggleFullscreen,
    setHelp: state.dialogs.setHelp,
    pageInput,
    menuButton,
    helpButton,
  });
  return {
    ...state,
    player,
    menuButton,
    helpButton,
    pageInput,
    toggleFullscreen,
  };
}

export type PlayerShell = ReturnType<typeof usePlayerShell>;

export type SurfaceProps = {
  runtime: Runtime;
  homeHref?: string;
  shell: PlayerShell;
};
