import { memo, type RefObject, useLayoutEffect, useRef } from 'react';
import { useI18n } from '../i18n/context.js';
import type {
  DeckDefinition,
  PresentationActions,
} from '../presentation/types.js';
import { type Layout, MAX_SCALE, type View, type Viewport } from './model.js';
import type { TrackSegment } from './track.js';

/* One page of the site: the slide, scaled to fit the viewport and placed on the track. */
export const SitePage = memo(function SitePage({
  deck,
  index,
  slug,
  viewport,
  reduced,
  segment,
  view,
  actions,
  onLayout,
  sections,
  minScale,
  column,
}: {
  deck: DeckDefinition;
  index: number;
  slug: string;
  viewport: Viewport;
  reduced: boolean;
  segment: TrackSegment | null;
  view: View;
  actions: PresentationActions;
  onLayout: (index: number, layout: Layout) => void;
  sections: RefObject<(HTMLElement | null)[]>;
  minScale: number;
  /** Column mode: the page's stage height comes from the track, not from this measurement. */
  column: boolean;
}) {
  const slide = deck.slides[index];
  const { locale } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = canvas.current!;
    const { width, height } = viewport;
    // A portrait screen (a phone) gives each page its slide's own height. A landscape screen keeps
    // the full-screen page.
    const portrait = width < height;
    const apply = (scale: number) => {
      element.style.width = `${width / scale}px`;
      element.style.setProperty(
        '--immersite-height',
        portrait ? '0px' : `${height / scale}px`,
      );
      element.style.transform = `scale(${scale})`;
      return element.offsetHeight;
    };
    const measure = () => {
      let scale = Math.max(
        minScale,
        Math.min(MAX_SCALE, width / deck.size.width, height / deck.size.height),
      );
      let design = apply(scale);
      for (
        let round = 0;
        !reduced &&
        round < 4 &&
        scale > minScale &&
        design > height / scale + 1;
        round++
      ) {
        scale = Math.max(minScale, height / design);
        design = apply(scale);
      }
      const natural = Math.ceil(design * scale);
      const content =
        portrait || reduced || design > height / scale + 1 ? natural : height;
      const stageHeight = portrait ? Math.min(height, natural) : height;
      if (!column) stage.current!.style.height = reduced ? `${content}px` : '';
      onLayout(index, {
        scale,
        content,
        stage: stageHeight,
        viewport: `${width}x${height}`,
      });
    };
    measure();
    let request = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(request);
      request = requestAnimationFrame(measure);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [deck.size, index, viewport, reduced, onLayout, minScale, column]);
  // Column mode: the stage is exactly as tall as the page's place in the column, the same number the
  // track uses to place the pages below it, so the two can never disagree.
  const columnHeight = column && !reduced && segment ? segment.viewport : null;
  useLayoutEffect(() => {
    if (columnHeight !== null)
      stage.current!.style.height = `${columnHeight}px`;
  }, [columnHeight]);
  return (
    <section
      ref={(element) => {
        sections.current[index] = element;
      }}
      className="immersite-page"
      data-page={slide.id}
      aria-label={slide.title}
      style={segment ? { top: segment.top, height: segment.height } : undefined}
    >
      <span
        className="immersite-anchor"
        id={slug}
        style={segment ? { top: segment.start - segment.top } : undefined}
      />
      <div className="immersite-stage" ref={stage}>
        <div className="immersite-canvas" ref={canvas}>
          <deck.RenderSlide
            slide={slide}
            step={view.step}
            mode="playback"
            active={view.active}
            still={!view.active || reduced}
            reducedMotion={reduced}
            locale={locale}
            actions={actions}
          />
        </div>
      </div>
    </section>
  );
});
