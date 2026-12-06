import { useLayoutEffect, useRef } from 'react';
import type { CapturedTransition } from '../TransitionSnapshot.js';
import type { DeckDefinition } from '../types.js';
import { runStageTransition } from './helpers.js';
import type { SetView, View } from './types.js';

/* Starts a transition whenever the page or step changes. Owns the refs the stage's layers use. */
export function useStageTransition(
  deck: DeckDefinition,
  view: View,
  setView: SetView,
  reduced: boolean,
) {
  const root = useRef<HTMLDivElement>(null);
  const captured = useRef<CapturedTransition | null>(null);
  const { serial, previous, direction } = view;
  const step = view.current.step;
  useLayoutEffect(
    () =>
      runStageTransition({
        transition: deck.transition,
        reduced,
        serial,
        previous,
        direction,
        root,
        captured,
        setView,
      }),
    [serial, step, previous, direction, deck.transition, reduced, setView],
  );
  return { root, captured };
}
