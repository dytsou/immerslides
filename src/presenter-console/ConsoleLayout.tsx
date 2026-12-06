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

/* Places the header, the three panels, and the navigation bar. It holds no state of its own. */
export function ConsoleLayout({
  deck,
  view,
  timer,
  audienceHref,
  header,
  panels,
  onOpenAudience,
  onPrevious,
  onNext,
  onJump,
}: Readonly<{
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
}>) {
  const {
    cue,
    linked,
    index,
    slide,
    next,
    nextIndex,
    nextSlide,
    finished,
    atStart,
  } = view;
  return (
    <div className="immerslides-presenter">
      <ConsoleHeader
        deck={deck}
        timer={timer}
        audienceHref={audienceHref}
        onOpenAudience={onOpenAudience}
        header={header}
      />
      <main className="presenter-grid">
        <CurrentPanel
          deck={deck}
          slide={slide}
          index={index}
          total={deck.slides.length}
          cue={cue}
        />
        <NextPanel
          deck={deck}
          next={next}
          nextIndex={nextIndex}
          nextSlide={nextSlide}
          finished={finished}
        />
        <NotesPanel slide={slide} />
        {panels}
      </main>
      <ConsoleNavigation
        linked={linked}
        slides={deck.slides}
        slide={slide}
        index={index}
        atStart={atStart}
        finished={finished}
        onPrevious={onPrevious}
        onNext={onNext}
        onJump={onJump}
      />
    </div>
  );
}
