import { inertActions } from '../inertActions.js';
import type { DeckDefinition } from '../types.js';

import { viewportStyle } from './helpers.js';

import { LiveSlide } from './LiveSlide.js';
import type { Point, Size } from './types.js';

export function OutgoingPage({
  deck,
  size,
  point,
}: Readonly<{
  deck: DeckDefinition;
  size: Size | null;
  point: Point;
}>) {
  return (
    <div className="page-outgoing" aria-hidden inert>
      <div
        className="stage-viewport"
        style={viewportStyle(deck, size, point.id)}
      >
        <LiveSlide
          deck={deck}
          point={point}
          frozen
          active={false}
          actions={inertActions}
        />
      </div>
    </div>
  );
}
