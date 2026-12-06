/** Scroll distance for one step, as a fraction of the viewport height. */
export const STEP_SCROLL = 0.3;
/** Column mode: after an animated page's last step, the column holds for this many step distances, so
    the reader scrolls a little more before the next page comes up. */
export const TAIL_STEPS = 3;

/** `height` is the page's own stage height. It defaults to the viewport height. */
export type PageMeasure = { steps: number; content: number; height?: number };
export type TrackSegment = {
  start: number;
  range: number;
  overflow: number;
  steps: number;
  top: number;
  height: number;
  /** The stage height of this page. */
  viewport: number;
  /** Column mode: where the page's top sits on the screen while its steps run. */
  hold: number;
  /** Column mode: how far the scroll moves from this page's steps to the next page's. */
  transition: number;
  /** Column mode: scroll held after the last step, before the column moves on. */
  tail: number;
};
export type Track = {
  viewport: number;
  segments: readonly TrackSegment[];
  height: number;
  /** Column mode (portrait screens): the pages form one column, moved as the reader scrolls. */
  column?: { height: number; line: number };
};
export type PagePosition = {
  offset: number;
  inner: number;
  step: number;
  visible: boolean;
  front: boolean;
  shared: number;
  settled: number;
};

export function createTrack(
  pages: readonly PageMeasure[],
  viewport: number,
): Track {
  const heights = pages.map((page) => page.height ?? viewport);
  let start = 0;
  const segments = pages.map((page, index) => {
    const height = heights[index];
    const stepScroll = Math.round(STEP_SCROLL * height);
    const overflow = Math.max(0, page.content - height);
    const range = Math.max((page.steps - 1) * stepScroll, overflow);
    // A transition takes as long as the page that leaves: the next page enters over the same distance.
    const incoming = index > 0 ? heights[index - 1] : 0;
    const outgoing = index < pages.length - 1 ? height : 0;
    const segment = {
      start,
      range,
      overflow,
      steps: page.steps,
      top: start - incoming,
      height: incoming + range + outgoing + height,
      viewport: height,
      hold: 0,
      transition: 0,
      tail: 0,
    };
    start += range + height;
    return segment;
  });
  const last = segments.at(-1)!;
  return {
    viewport,
    segments,
    height: last.start + last.range + last.viewport,
  };
}

/**
 * Column mode (portrait screens). Pages form one column. A page runs its steps while it sits at the
 * line, a third of the way down the screen, and the next page then arrives directly below it. The
 * first page starts at the top of the screen, since nothing lies above it.
 */
export function createColumnTrack(
  pages: readonly PageMeasure[],
  viewport: number,
): Track {
  const line = Math.round(viewport / 3);
  const heights = pages.map((page) => page.height ?? viewport);
  const holds: number[] = [];
  for (let index = 0; index < heights.length; index++) {
    holds.push(
      index === 0 ? 0 : Math.min(line, holds[index - 1] + heights[index - 1]),
    );
  }
  let scroll = 0;
  let column = 0;
  const segments = pages.map((page, index) => {
    const height = heights[index];
    const stepScroll = Math.round(STEP_SCROLL * height);
    const overflow = Math.max(0, page.content - height);
    const range = Math.max((page.steps - 1) * stepScroll, overflow);
    // The column moves from this page's hold to the next page's hold. Each page keeps its own height
    // above it, so the next page is always directly below.
    const tail = page.steps > 1 ? Math.round(TAIL_STEPS * stepScroll) : 0;
    const transition =
      index < pages.length - 1 ? height + holds[index] - holds[index + 1] : 0;
    const segment = {
      start: scroll,
      range,
      overflow,
      steps: page.steps,
      top: column,
      height,
      viewport: height,
      hold: holds[index],
      transition,
      tail,
    };
    scroll += range + tail + transition;
    column += height;
    return segment;
  });
  const last = segments.at(-1)!;
  return {
    viewport,
    segments,
    height: last.start + last.range + last.tail + viewport,
    column: { height: column, line },
  };
}

/** Where the column is, for a scroll position: it holds still during a page's steps, then moves. */
export function columnOffset(track: Track, y: number): number {
  const { segments } = track;
  let index = 0;
  for (let i = 0; i < segments.length; i++)
    if (y >= segments[i].start) index = i;
  const segment = segments[index];
  return (
    segment.top -
    segment.hold +
    Math.min(
      segment.transition,
      Math.max(0, y - segment.start - segment.range - segment.tail),
    )
  );
}

function readColumnPosition(
  track: Track,
  index: number,
  y: number,
): PagePosition {
  const segment = track.segments[index];
  const height = segment.viewport;
  const line = track.column!.line;
  const last = segment.steps - 1;
  // Where the page's top is on the screen: positive is below. The page is at the front while the line
  // falls within it.
  const offset = segment.top - columnOffset(track, y);
  const local = y - segment.start;
  let inner = 0;
  let step = 0;
  if (local > segment.range) {
    inner = segment.overflow;
    step = last;
  } else if (local >= 0) {
    inner = Math.min(local, segment.overflow);
    if (last) step = Math.min(last, Math.round(local / (segment.range / last)));
  }
  const distance = Math.abs(offset - segment.hold);
  return {
    offset,
    inner,
    step,
    visible: offset < track.viewport && offset + height > 0,
    front: offset <= line && offset + height > line,
    shared: Math.max(0, Math.min(1, 5.5 - (10 * distance) / height)),
    settled: Math.max(0, Math.min(1, 1.5 - (12.5 * distance) / height)),
  };
}

export function positionOf(track: Track, index: number, step: number) {
  const segment = track.segments[index];
  const last = segment.steps - 1;
  return (
    segment.start +
    (last ? (segment.range * Math.max(0, Math.min(last, step))) / last : 0)
  );
}

export function readPosition(
  track: Track,
  index: number,
  y: number,
): PagePosition {
  if (track.column) return readColumnPosition(track, index, y);
  const { segments } = track;
  const segment = segments[index];
  const viewport = segment.viewport;
  const last = segment.steps - 1;
  let local = y - segment.start;
  if (index === 0) local = Math.max(0, local);
  if (index === segments.length - 1) local = Math.min(segment.range, local);
  let offset = 0;
  let inner = 0;
  let step = 0;
  if (local < 0) offset = -local;
  else if (local > segment.range) {
    offset = segment.range - local;
    inner = segment.overflow;
    step = last;
  } else {
    inner = Math.min(local, segment.overflow);
    if (last) step = Math.min(last, Math.round(local / (segment.range / last)));
  }
  const distance = Math.abs(offset);
  return {
    offset,
    inner,
    step,
    visible: distance < viewport,
    front: offset > -viewport / 2 && offset <= viewport / 2,
    shared: Math.max(0, Math.min(1, 5.5 - (10 * distance) / viewport)),
    settled: Math.max(0, Math.min(1, 1.5 - (12.5 * distance) / viewport)),
  };
}

/** The nearer complete page when y stops inside a page-to-page transition. */
export function snapTarget(track: Track, y: number): number | null {
  const { segments } = track;
  for (let index = 0; index < segments.length - 1; index++) {
    const from =
      segments[index].start + segments[index].range + segments[index].tail;
    const to = segments[index + 1].start;
    if (y > from + 1 && y < to - 1) return y - from < to - y ? from : to;
  }
  return null;
}
