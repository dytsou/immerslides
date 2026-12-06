import type { DeckDefinition } from 'immerslides';
import { useRef } from 'react';
import { followChange, routesOf } from './helpers.js';

/* A counter that moves on when the followed chapter changes. The player remounts with each new value. */
export function usePlayerGeneration(
  shown: DeckDefinition | null,
  deck: DeckDefinition,
  comingSoon: Parameters<typeof routesOf>[1],
): number {
  const generation = useRef(0);
  const previous = useRef<DeckDefinition | null>(null);
  if (shown === null) return generation.current;
  const routes = routesOf(deck, comingSoon);
  /* Runs during render on purpose: the URL has to move before the player reads the new deck. */
  if (followChange(shown, previous.current, routes, comingSoon?.id)) {
    generation.current += 1;
  }
  previous.current = shown;
  return generation.current;
}
