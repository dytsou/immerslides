import { reduce } from '../state.js';
import type { DeckDefinition, PlaybackRuntime } from '../types.js';

/* The step after the current one, and whether the presentation has ended. */
export function useNextStep(
  deck: DeckDefinition,
  state: PlaybackRuntime['state'],
) {
  const next = reduce(deck, state, { type: 'next' });
  const finished = next === state;
  const nextIndex = deck.slides.findIndex((item) => item.id === next.slideId);
  const nextSlide = deck.slides[nextIndex];
  return { next, finished, nextIndex, nextSlide };
}
