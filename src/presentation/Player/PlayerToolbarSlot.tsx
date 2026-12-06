import { PlayerToolbar } from '../PlayerToolbar/index.js';
import type { Runtime } from './types.js';
import type { PlayerShell } from './usePlayerShell.js';

export function PlayerToolbarSlot({
  runtime,
  homeHref,
  shell,
}: Readonly<{
  runtime: Runtime;
  homeHref?: string;
  shell: PlayerShell;
}>) {
  return (
    <PlayerToolbar
      runtime={runtime}
      homeHref={homeHref}
      visible={shell.chrome.tools || shell.dialogs.menu || shell.dialogs.help}
      fullscreen={shell.chrome.fullscreen}
      menuButton={shell.menuButton}
      helpButton={shell.helpButton}
      pageInput={shell.pageInput}
      onFocus={shell.chrome.revealTools}
      onOpenNavigator={shell.dialogs.openNavigator}
      onOpenHelp={() => shell.dialogs.setHelp(true)}
      onToggleFullscreen={() => void shell.toggleFullscreen()}
      onOpenPresenter={
        shell.presenterEnabled ? shell.presenter.open : undefined
      }
      railHidden={shell.rail.railHidden}
      onToggleRail={shell.rail.railToggle ? shell.rail.toggleRail : undefined}
    />
  );
}
