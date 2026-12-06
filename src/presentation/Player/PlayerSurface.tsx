import { PresentationStage } from '../Stage/index.js';
import { PlayerDialogs } from './PlayerDialogs.js';
import { PlayerFeedback } from './PlayerFeedback.js';
import { PlayerToolbarSlot } from './PlayerToolbarSlot.js';
import type { SurfaceProps } from './usePlayerShell.js';

export function PlayerSurface(props: Readonly<SurfaceProps>) {
  const { runtime, homeHref, shell } = props;
  return (
    <div
      ref={shell.player}
      className="presentation-player projection-app"
      data-ready={shell.ready}
      onPointerMove={shell.chrome.revealTools}
      onPointerDown={shell.chrome.revealTools}
    >
      <PresentationStage />
      <PlayerToolbarSlot runtime={runtime} homeHref={homeHref} shell={shell} />
      {shell.feedback && (
        <PlayerFeedback
          message={shell.feedback}
          onDismiss={() => shell.setFeedback('')}
        />
      )}
      <PlayerDialogs runtime={runtime} dialogs={shell.dialogs} />
    </div>
  );
}
