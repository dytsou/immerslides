import {
  CurrentPanel,
  NextPanel,
  NotesPanel,
} from '../PresenterPanels/index.js';
import type { GridProps } from './types.js';

/* The current slide, the next one, and the notes. */
export function PresenterGrid(props: Readonly<GridProps>) {
  const { deck, slide, index, state, next, nextIndex, nextSlide, finished } =
    props;
  return (
    <main className="presenter-grid">
      <CurrentPanel
        deck={deck}
        slide={slide}
        index={index}
        total={deck.slides.length}
        cue={state}
      />
      <NextPanel
        deck={deck}
        next={next}
        nextIndex={nextIndex}
        nextSlide={nextSlide}
        finished={finished}
      />
      <NotesPanel slide={slide} />
    </main>
  );
}
