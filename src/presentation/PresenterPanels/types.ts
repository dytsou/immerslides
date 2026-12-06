import type { DeckDefinition, SlideDefinition, SlideId } from '../types.js';

/* Panels shared by the built-in presenter and the presenter console. */

/** A slide and a step within it: where the deck is, or where it goes next. */
export type PanelCue = { slideId: SlideId; step: number };

/* The slide on screen now. */
export type CurrentProps = Readonly<{
  deck: DeckDefinition;
  slide: SlideDefinition;
  index: number;
  total: number;
  cue: PanelCue;
}>;

/* The next step or slide. After the last one it says the talk is over. */
export type NextProps = Readonly<{
  deck: DeckDefinition;
  next: PanelCue;
  nextIndex: number;
  nextSlide: SlideDefinition;
  finished: boolean;
}>;
