import { usePlayback } from '../context/index.js';
import { PresenterPortal } from '../Presenter/index.js';
import { PlayerSurface } from './PlayerSurface.js';
import { usePlayerShell } from './usePlayerShell.js';

export function PlayerView({ homeHref }: Readonly<{ homeHref?: string }>) {
  const runtime = usePlayback();
  const shell = usePlayerShell(runtime);
  return (
    <div className="immerslides-player" data-deck={runtime.deck.id}>
      <PlayerSurface runtime={runtime} homeHref={homeHref} shell={shell} />
      {shell.presenter.presenterWindow && (
        <PresenterPortal presenter={shell.presenter.presenterWindow} />
      )}
    </div>
  );
}
