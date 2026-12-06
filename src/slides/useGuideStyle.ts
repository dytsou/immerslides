import type { CSSProperties } from 'react';
import type { StageOverlayProps } from '../presentation/types.js';

/* Where the chapter guide sits over the stage, scaled with the stage. */
export function useGuideStyle(
  deck: StageOverlayProps['deck'],
  viewport: StageOverlayProps['viewport'],
  scale: number,
): CSSProperties {
  return {
    left: (viewport.width - deck.size.width * scale) / 2 + 48 * scale,
    top: (viewport.height - deck.size.height * scale) / 2 + 330 * scale,
    transform: `scale(${scale})`,
  };
}
