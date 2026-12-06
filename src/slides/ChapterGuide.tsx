import type { StageOverlayProps } from '../presentation/types.js';
import { ChapterRail } from './ChapterRail/index.js';
import { useGuideStyle } from './useGuideStyle.js';

export function ChapterGuide({
  deck,
  slide,
  viewport,
  scale,
  actions,
}: StageOverlayProps) {
  const style = useGuideStyle(deck, viewport, scale);
  return (
    <div className="immerslides-guide-overlay" style={style}>
      <ChapterRail deck={deck} slide={slide} onJump={actions.jump} />
    </div>
  );
}
