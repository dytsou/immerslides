import type { CSSProperties, RefObject } from 'react';
import type { Viewport } from '../model.js';

import { MAX_SCALE } from '../model.js';
import type { TrackSegment } from '../track.js';
import type { FitOptions, LayoutInput } from './types.js';

/* Sets the page's scale and returns its unscaled height. */
export function applyPageScale(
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
export function fitPage(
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

/* Measures the page at the current screen size and reports the layout to the track. */
export function layoutPage(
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

/* The page's place on the track. Nothing is set when the page is not placed there. */
export function pageStyle(
  segment: TrackSegment | null,
): CSSProperties | undefined {
  return segment ? { top: segment.top, height: segment.height } : undefined;
}

/* The anchor sits where the page's content starts, so the page's own address scrolls to it. */
export function anchorStyle(
  segment: TrackSegment | null,
): CSSProperties | undefined {
  return segment ? { top: segment.start - segment.top } : undefined;
}
