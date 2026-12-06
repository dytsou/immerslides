import { previewCanvasStyle } from './helpers.js';
import { PreviewSlide } from './PreviewSlide.js';
import type { SlidePreviewProps } from './types.js';
import { useFrameScale } from './useFrameScale.js';
import { usePreviewSlide } from './usePreviewSlide.js';

/** Shares the slide renderer, never a playback store, provider, or timer. */
export function SlidePreview(props: Readonly<SlidePreviewProps>) {
  const { deck, slideId, step } = props;
  const slide = usePreviewSlide(deck, slideId);
  const { frame, scale } = useFrameScale(deck.size.width);
  return (
    <div
      className="immerslides-preview"
      data-deck={deck.id}
      ref={frame}
      style={{ aspectRatio: `${deck.size.width}/${deck.size.height}` }}
      aria-hidden
      inert
    >
      <div className="preview-canvas" style={previewCanvasStyle(deck, scale)}>
        <PreviewSlide
          deck={deck}
          slide={slide}
          step={step ?? slide.steps - 1}
        />
      </div>
    </div>
  );
}

export type { SlidePreviewProps } from './types.js';
