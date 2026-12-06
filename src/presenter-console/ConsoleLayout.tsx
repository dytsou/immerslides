import type { ReactNode } from 'react';
import {
  CurrentPanel,
  NextPanel,
  NotesPanel,
} from '../presentation/PresenterPanels.js';
import type { DeckDefinition, SlideDefinition } from '../presentation/types.js';
import type { ConsoleTimer } from '../presentation/useTimer.js';
import { ConsoleHeader } from './ConsoleHeader.js';
import { ConsoleNavigation } from './ConsoleNavigation.js';
import type { PresenterConsoleState } from './usePresenterConsole.js';

type ConsoleLayoutProps = Readonly<{
  deck: DeckDefinition;
  view: PresenterConsoleState;
  timer: ConsoleTimer;
  audienceHref?: string;
  header?: ReactNode;
  panels?: ReactNode;
  onOpenAudience: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (slide: SlideDefinition) => void;
}>;

/* The current, next, and notes panels, followed by any extra panels. */
function ConsolePanelGrid({
  deck,
  view,
  panels,
}: {
  deck: DeckDefinition;
  view: PresenterConsoleState;
  panels?: ReactNode;
}) {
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

/* Places the header, the three panels, and the navigation bar. It holds no state of its own. */
export function ConsoleLayout(props: ConsoleLayoutProps) {
  const { deck, view, timer, audienceHref, header, onOpenAudience } = props;
  return (
    <div className="immerslides-presenter">
      <ConsoleHeader
        deck={deck}
        timer={timer}
        audienceHref={audienceHref}
        onOpenAudience={onOpenAudience}
        header={header}
      />
      <ConsolePanelGrid deck={deck} view={view} panels={props.panels} />
      <ConsoleNavigation
        linked={view.linked}
        slides={deck.slides}
        slide={view.slide}
        index={view.index}
        atStart={view.atStart}
        finished={view.finished}
        onPrevious={props.onPrevious}
        onNext={props.onNext}
        onJump={props.onJump}
      />
    </div>
  );
}
