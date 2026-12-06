import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/context.js';
import { SiteContext } from '../site/context.js';
import { inertActions } from './inertActions.js';
import type { DeckDefinition, SlideDefinition, SlideId } from './types.js';

export type SlidePreviewProps = {
  deck: DeckDefinition;
  slideId: SlideId;
  step?: number;
};

/* Scales the preview's slide to the width of its frame. */
function useFrameScale(deckWidth: number) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const element = frame.current!;
    const measure = () => setScale(element.clientWidth / deckWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [deckWidth]);
  return { frame, scale };
}

/* The slide itself, rendered once with the viewer's locale and no motion. */
function PreviewSlide({
  deck,
  slide,
  step,
}: {
  deck: DeckDefinition;
  slide: SlideDefinition;
  step: number;
}) {
  const { locale } = useI18n();
  return (
    <SiteContext.Provider value={null}>
      <deck.RenderSlide
        slide={slide}
        step={step}
        mode="preview"
        still
        active={false}
        reducedMotion
        locale={locale}
        actions={inertActions}
      />
    </SiteContext.Provider>
  );
}

/* The canvas is the slide at its design size, scaled to the frame. It stays hidden until it has a scale. */
function previewCanvasStyle(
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

/** Shares the slide renderer, never a playback store, provider, or timer. */
export function SlidePreview(props: Readonly<SlidePreviewProps>) {
  const { deck, slideId, step } = props;
  const slide = deck.slides.find((slide) => slide.id === slideId)!;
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
