import type { SlideId } from '../types.js';

/* Slide marks (a star icon) for the player. The three pieces fill the deck's extension points:
     Provider  <- SlideMarksProvider
     Controls  <- SlideMarkControls   (the star for this slide, and the count that opens "Marked")
     Navigator <- SlideMarkNavigator  (a star on each slide, and the "Marked" filter)
   Marks live in memory for one playback. They clear when the playback restarts
   (state.generation changes), and a reload clears them too. */

export type SlideMarkState = {
  marked: ReadonlySet<SlideId>;
  toggle: (id: SlideId) => void;
};
