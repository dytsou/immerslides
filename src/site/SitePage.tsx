import {
  type CSSProperties,
  memo,
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';
import { useI18n } from '../i18n/context.js';
import type { Locale } from '../i18n/messages.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
} from '../presentation/types.js';
import { type Layout, MAX_SCALE, type View, type Viewport } from './model.js';
import type { TrackSegment } from './track.js';

type SitePageProps = {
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
};

type FitOptions = {
  minScale: number;
  reduced: boolean;
  deckSize: DeckDefinition['size'];
};

/* Sets the page's scale and returns its unscaled height. */
function applyPageScale(
  element: HTMLElement,
  viewport: Viewport,
  portrait: boolean,
  scale: number,
) {
  element.style.width = `${viewport.width / scale}px`;
  element.style.setProperty(
    '--immersite-height',
    portrait ? '0px' : `${viewport.height / scale}px`,
  );
  element.style.transform = `scale(${scale})`;
  return element.offsetHeight;
}

/* Finds the scale that fits the screen. A portrait screen (a phone) gives each page its slide's own
 * height. A landscape screen keeps the full-screen page. */
function fitPage(
  element: HTMLElement,
  viewport: Viewport,
  options: FitOptions,
) {
  const { width, height } = viewport;
  const { minScale, reduced, deckSize } = options;
  const portrait = width < height;
  let scale = Math.max(
    minScale,
    Math.min(MAX_SCALE, width / deckSize.width, height / deckSize.height),
  );
  let design = applyPageScale(element, viewport, portrait, scale);
  for (
    let round = 0;
    !reduced && round < 4 && scale > minScale && design > height / scale + 1;
    round++
  ) {
    scale = Math.max(minScale, height / design);
    design = applyPageScale(element, viewport, portrait, scale);
  }
  return { scale, design, portrait };
}

type LayoutInput = FitOptions & {
  index: number;
  viewport: Viewport;
  column: boolean;
  onLayout: SitePageProps['onLayout'];
};

/* Measures the page at the current screen size and reports the layout to the track. */
function layoutPage(
  element: HTMLElement,
  stage: RefObject<HTMLDivElement | null>,
  input: LayoutInput,
) {
  const { index, viewport, reduced, column, onLayout } = input;
  const { width, height } = viewport;
  const { scale, design, portrait } = fitPage(element, viewport, input);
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
}

/* Measures now, then again after each resize, at most once a frame. */
function observeResize(element: HTMLElement, measure: () => void) {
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
}

function usePageFit(props: SitePageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { index, viewport, reduced, onLayout, minScale, column } = props;
  const deckSize = props.deck.size;
  useLayoutEffect(() => {
    const element = canvas.current!;
    const measure = () =>
      layoutPage(element, stage, {
        index,
        viewport,
        reduced,
        column,
        onLayout,
        minScale,
        deckSize,
      });
    return observeResize(element, measure);
  }, [deckSize, index, viewport, reduced, onLayout, minScale, column]);
  // Column mode: the stage is exactly as tall as the page's place in the column, the same number the
  // track uses to place the pages below it, so the two can never disagree.
  const columnHeight =
    column && !reduced && props.segment ? props.segment.viewport : null;
  useLayoutEffect(() => {
    if (columnHeight !== null)
      stage.current!.style.height = `${columnHeight}px`;
  }, [columnHeight]);
  return { stage, canvas };
}

type PageSectionProps = SitePageProps & {
  slide: SlideDefinition;
  locale: Locale;
  stage: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLDivElement | null>;
};

/* The page's place on the track. Nothing is set when the page is not placed there. */
function pageStyle(segment: TrackSegment | null): CSSProperties | undefined {
  return segment ? { top: segment.top, height: segment.height } : undefined;
}

/* The anchor sits where the page's content starts, so the page's own address scrolls to it. */
function anchorStyle(segment: TrackSegment | null): CSSProperties | undefined {
  return segment ? { top: segment.start - segment.top } : undefined;
}

/* The slide inside the page's canvas, rendered at its design size. */
function PageCanvas(props: PageSectionProps) {
  const { slide, locale, canvas } = props;
  return (
    <div className="immersite-canvas" ref={canvas}>
      <props.deck.RenderSlide
        slide={slide}
        step={props.view.step}
        mode="playback"
        active={props.view.active}
        still={!props.view.active || props.reduced}
        reducedMotion={props.reduced}
        locale={locale}
        actions={props.actions}
      />
    </div>
  );
}

function PageSection(props: PageSectionProps) {
  const { slide, stage } = props;
  return (
    <section
      ref={(element) => {
        props.sections.current[props.index] = element;
      }}
      className="immersite-page"
      data-page={slide.id}
      aria-label={slide.title}
      style={pageStyle(props.segment)}
    >
      <span
        className="immersite-anchor"
        id={props.slug}
        style={anchorStyle(props.segment)}
      />
      <div className="immersite-stage" ref={stage}>
        <PageCanvas {...props} />
      </div>
    </section>
  );
}

/* One page of the site: the slide, scaled to fit the viewport and placed on the track. */
export const SitePage = memo(function SitePage(props: SitePageProps) {
  const slide = props.deck.slides[props.index];
  const { locale } = useI18n();
  const { stage, canvas } = usePageFit(props);
  return (
    <PageSection
      {...props}
      slide={slide}
      locale={locale}
      stage={stage}
      canvas={canvas}
    />
  );
});
