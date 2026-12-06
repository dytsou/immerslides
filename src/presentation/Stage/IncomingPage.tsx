import type { DeckDefinition, PresentationActions } from '../types.js';
import { viewportStyle } from './helpers.js';
import { LiveSlide } from './LiveSlide.js';
import type { Point, Size } from './types.js';

export function IncomingPage({
  deck,
  size,
  point,
  frozen,
  actions,
}: Readonly<{
  deck: DeckDefinition;
  size: Size | null;
  point: Point;
  frozen: boolean;
  actions: PresentationActions;
}>) {
  return (
    <div className="page-incoming">
      <div
        className="stage-viewport"
        style={viewportStyle(deck, size, point.id)}
      >
        <LiveSlide
          deck={deck}
          point={point}
          frozen={frozen}
          active
          actions={actions}
        />
      </div>
    </div>
  );
}
