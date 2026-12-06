import type { RefObject } from 'react';
import type { CapturedTransition } from '../TransitionSnapshot.js';
import { TransitionSnapshot } from '../TransitionSnapshot.js';
import { PageTransition } from './PageTransition.js';
import type { LayerProps } from './types.js';

export function StageLayers({
  captured,
  ...layer
}: LayerProps & {
  captured: RefObject<CapturedTransition | null>;
}) {
  const { deck } = layer.runtime;
  return (
    <TransitionSnapshot
      serial={layer.view.serial}
      root={layer.root}
      capture={
        !layer.reduced && deck.transition ? deck.transition.capture : undefined
      }
      onCapture={(snapshot) => {
        captured.current = snapshot;
      }}
    >
      <PageTransition {...layer} />
    </TransitionSnapshot>
  );
}
