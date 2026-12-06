import type { ReactNode } from 'react';
import {
  CurrentPanel,
  NextPanel,
  NotesPanel,
} from '../../presentation/PresenterPanels/index.js';
import type { DeckDefinition } from '../../presentation/types.js';
import type { PresenterConsoleState } from '../usePresenterConsole.js';

/* The current, next, and notes panels, followed by any extra panels. */
export function ConsolePanelGrid({
  deck,
  view,
  panels,
}: Readonly<{
  deck: DeckDefinition;
  view: PresenterConsoleState;
  panels?: ReactNode;
}>) {
  return (
    <main className="presenter-grid">
      <CurrentPanel
        deck={deck}
        slide={view.slide}
        index={view.index}
        total={deck.slides.length}
        cue={view.cue}
      />
      <NextPanel
        deck={deck}
        next={view.next}
        nextIndex={view.nextIndex}
        nextSlide={view.nextSlide}
        finished={view.finished}
      />
      <NotesPanel slide={view.slide} />
      {panels}
    </main>
  );
}
