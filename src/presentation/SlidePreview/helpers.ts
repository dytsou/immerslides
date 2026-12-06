import type { CSSProperties } from 'react';
import type { DeckDefinition } from '../types.js';

/* The canvas is the slide at its design size, scaled to the frame. It stays hidden until it has a scale. */
export function previewCanvasStyle(
  deck: DeckDefinition,
  scale: number,
): CSSProperties {
  return {
    width: deck.size.width,
    height: deck.size.height,
    transform: `scale(${scale})`,
    visibility: scale ? undefined : 'hidden',
  };
}
