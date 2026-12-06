import type { DeckDefinition, SlideId } from '../types.js';

/* The slide a preview shows. */
export function usePreviewSlide(deck: DeckDefinition, slideId: SlideId) {
  return deck.slides.find((slide) => slide.id === slideId)!;
}
