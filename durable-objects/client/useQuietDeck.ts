import type { DeckDefinition } from 'immerslides';
import { useMemo } from 'react';
import { NoControls } from './helpers.js';

/* The deck without its toolbar, for a page that only follows the presenter. */
export function useQuietDeck(deck: DeckDefinition) {
  return useMemo(() => ({ ...deck, Controls: NoControls }), [deck]);
}
