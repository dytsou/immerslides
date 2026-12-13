import type { SlideRoutes } from '../../presentation/routing.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
  SlideId,
} from '../../presentation/types.js';
import { siteHref } from '../href.js';
import type { Layout, View, Viewport } from '../model.js';
import { sameView, withHash } from '../model.js';
import type { Track } from '../track.js';
import { createColumnTrack, createTrack, readPosition } from '../track.js';
import type {
  GoTo,
  Latest,
  PageFrame,
  Ref,
  SiteRefs,
  SiteState,
  TrackPageArgs,
} from './types.js';

export function createSiteRefs(): SiteRefs {
  return {
    root: { current: null },
    probe: { current: null },
    trackElement: { current: null },
    columnElement: { current: null },
    sections: { current: [] },
    written: { current: [] },
    anchor: { current: null },
    started: { current: false },
    shown: { current: -1 },
  };
}

/* Keeps the tallest height a page has had on this screen size. Its steps can reveal and hide
 * content, and the pages below must not jump up and down with it. */
export function mergeLayout(
  current: readonly (Layout | null)[],
  index: number,
  measured: Layout,
): readonly (Layout | null)[] {
  const previous = current[index];
  const layout: Layout = {
    ...measured,
    stage:
      previous?.viewport === measured.viewport
        ? Math.max(previous.stage, measured.stage)
        : measured.stage,
  };
  if (
    previous &&
    Math.abs(previous.scale - layout.scale) < 1e-4 &&
    Math.abs(previous.content - layout.content) < 0.5 &&
    previous.stage === layout.stage &&
    previous.viewport === layout.viewport
  )
    return current;
  const next = current.slice();
  next[index] = layout;
  return next;
}

export function buildTrack(
  deck: DeckDefinition,
  layouts: readonly (Layout | null)[],
  viewport: Viewport,
): Track {
  const pages = layouts.map((layout, index) => ({
    steps: deck.slides[index].steps,
    content: layout!.content,
    height: layout!.stage,
  }));
  const create =
    viewport.width < viewport.height ? createColumnTrack : createTrack;
  return create(pages, viewport.height);
}

export function initialViews(
  deck: DeckDefinition,
  reduced: boolean,
): readonly View[] {
  return deck.slides.map((slide) => ({
    step: reduced ? slide.steps - 1 : 0,
    active: false,
    front: false,
  }));
}

export function staticPageView(
  section: HTMLElement,
  slide: SlideDefinition,
  viewport: Viewport,
) {
  const rect = section.getBoundingClientRect();
  const middle = viewport.height / 2;
  const view: View = {
    step: slide.steps - 1,
    active: rect.bottom > 0 && rect.top < viewport.height,
    front: rect.top <= middle && rect.bottom > middle,
  };
  return { view, local: -rect.top };
}

/* Writes the page's scroll variables, unless they already hold these values. */
export function writePageVariables(
  section: HTMLElement,
  written: Ref<string[]>,
  index: number,
  [shift, inner, shared, settled]: string[],
) {
  const key = `${shift} ${inner} ${shared} ${settled}`;
  if (written.current[index] === key) return;
  written.current[index] = key;
  section.style.setProperty('--immersite-shift', shift);
  section.style.setProperty('--immersite-inner', inner);
  section.style.setProperty('--immersite-shared', shared);
  section.style.setProperty('--immersite-settled', settled);
}

/* Returns the page's view, and the scroll position inside it. Writes the page's scroll variables. */
export function trackPageView(args: TrackPageArgs) {
  const { section, index, track, layouts, y, written } = args;
  const position = readPosition(track, index, y);
  const view: View = {
    step: position.step,
    active: position.visible,
    front: position.front,
  };
  const local = y - track.segments[index].start;
  if (position.visible) {
    const scale = layouts[index]!.scale;
    // In column mode the page already sits at its offset, so only the overflow inside it moves.
    const shift = `${((track.column ? 0 : position.offset) - position.inner) / scale}px`;
    const inner = `${position.inner / scale}px`;
    writePageVariables(section, written, index, [
      shift,
      inner,
      String(position.shared),
      String(position.settled),
    ]);
  }
  return { view, local };
}

export function measurePage(
  refs: SiteRefs,
  slide: SlideDefinition,
  index: number,
  frame: PageFrame,
): View {
  const section = refs.sections.current[index]!;
  const { reduced, track, viewport } = frame;
  const { view, local } =
    reduced || !track
      ? staticPageView(section, slide, viewport)
      : trackPageView({
          section,
          index,
          track,
          layouts: frame.layouts,
          y: frame.y,
          written: refs.written,
        });
  section.toggleAttribute('data-visible', view.active);
  section.toggleAttribute('data-front', view.front);
  if (view.front)
    refs.anchor.current = { index, local, reduced: reduced || !track };
  return view;
}

export function nextViews(current: readonly View[], next: readonly View[]) {
  if (next.every((view, index) => sameView(view, current[index])))
    return current;
  return next.map((view, index) =>
    sameView(view, current[index]) ? current[index] : view,
  );
}

/* Shows the front page in the address bar and the document title. */
export function syncFrontPage(
  next: readonly View[],
  refs: SiteRefs,
  deck: DeckDefinition,
  routes: SlideRoutes,
) {
  const front = next.findIndex((view) => view.front);
  if (!refs.started.current || front < 0 || front === refs.shown.current)
    return;
  refs.shown.current = front;
  const slide = deck.slides[front];
  const href = siteHref(routes, slide.id);
  if (window.location.hash !== href)
    window.history.replaceState(window.history.state, '', withHash(href));
  document.title = `${slide.title} · ${deck.title}`;
}

export function jumpTo(
  deck: DeckDefinition,
  routes: SlideRoutes,
  id: SlideId,
  go: GoTo,
) {
  const target = deck.slides.findIndex((item) => item.id === id);
  if (target < 0) return;
  const href = siteHref(routes, id);
  if (window.location.hash !== href)
    window.history.pushState(window.history.state, '', withHash(href));
  go(target, 0);
}

/* Navigation for one page. Each function reads the latest state when it runs. */
export function pageActions(
  deck: DeckDefinition,
  routes: SlideRoutes,
  index: number,
  go: GoTo,
  latest: Latest,
): PresentationActions {
  const slide = deck.slides[index];
  const step = () =>
    latest.current.reduced ? null : latest.current.views[index].step;
  return {
    next: () => {
      const current = step();
      if (current !== null && current < slide.steps - 1) go(index, current + 1);
      else go(index + 1, 0);
    },
    previous: () => {
      const current = step();
      if (current) go(index, current - 1);
      else go(index - 1, (deck.slides[index - 1]?.steps ?? 1) - 1);
    },
    nextSlide: () => go(index + 1, 0),
    previousSlide: () => go(index - 1, 0),
    jump: (id) => jumpTo(deck, routes, id, go),
    restart: () => go(0, 0),
  };
}

/* The front page, and the step it is on. */
export function frontPage(site: SiteState) {
  const frontIndex = site.views.findIndex((view) => view.front);
  const front = site.deck.slides[Math.max(0, frontIndex)];
  const frontStep =
    site.reduced || frontIndex < 0 ? 0 : site.views[frontIndex].step;
  return { front, frontStep };
}
