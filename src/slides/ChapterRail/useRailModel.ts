import type {
  DeckDefinition,
  SlideDefinition,
} from '../../presentation/types.js';
import { chapterPosition } from './helpers.js';

/* The chapters of the deck, and the position of the current one. */
export function useRailModel(deck: DeckDefinition, slide: SlideDefinition) {
  return {
    chapters: deck.chapters ?? [],
    current: chapterPosition(deck, slide),
  };
}
