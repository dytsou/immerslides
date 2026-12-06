import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { I18nProvider, useI18n } from '../i18n/context.js';
import { localizeDeck } from '../i18n/deck.js';
import type { Locale } from '../i18n/messages.js';
import {
  createSlideRoutes,
  type SlideRoutes,
  slideHref,
} from '../presentation/routing.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
  SlideId,
} from '../presentation/types.js';
import { useReducedMotion } from '../presentation/useReducedMotion.js';
import { SiteContext } from './context.js';
import {
  useHashNavigation,
  useManualScrollRestoration,
  useScrollUpdates,
  useSnapToPage,
  useViewport,
} from './hooks.js';
import { parseSiteHash, siteHref } from './href.js';
import {
  type Anchor,
  type Layout,
  MIN_SCALE,
  sameView,
  type View,
  type Viewport,
  withHash,
} from './model.js';
import { SitePage } from './SitePage.js';
import {
  columnOffset,
  createColumnTrack,
  createTrack,
  positionOf,
  readPosition,
  type Track,
} from './track.js';

export type SiteProps = {
  deck: DeckDefinition;
  /** Presentation entry that receives the current `#/slug?step=` fragment. */
  presentationHref?: string;
  /** Interface and content language. Defaults to the nearest provider, then `zh-Hant`. */
  locale?: Locale;
  /** The smallest scale a page is drawn at, 0.5 by default. Lower it (for example to 0.1) to fit the
   *  whole slide on a narrow screen. Text gets smaller, and the layout stays the same as on desktop. */
  minScale?: number;
  /** The motion layout. Defaults to the system's reduced-motion setting. `reduced` gives the static
   *  reading layout on any screen: each page shows its final state at its own height. */
  motion?: 'animated' | 'reduced';
};

export function Site({ locale, ...props }: Readonly<SiteProps>) {
  return (
    <I18nProvider locale={locale}>
      <SiteView key={props.deck.id} {...props} />
    </I18nProvider>
  );
}

type Ref<T> = { current: T };

/* Mutable holders that the hooks share. They are not React state, so writing them never re-renders. */
type SiteRefs = {
  probe: Ref<HTMLDivElement | null>;
  trackElement: Ref<HTMLDivElement | null>;
  columnElement: Ref<HTMLDivElement | null>;
  sections: Ref<(HTMLElement | null)[]>;
  written: Ref<string[]>;
  anchor: Ref<Anchor | null>;
  started: Ref<boolean>;
  shown: Ref<number>;
};

function createSiteRefs(): SiteRefs {
  return {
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

/* Created once per site, so the callbacks built from it keep the same identity between renders. */
function useSiteRefs(): SiteRefs {
  const [refs] = useState(createSiteRefs);
  return refs;
}

type LatestState = {
  track: Track | null;
  reduced: boolean;
  views: readonly View[];
  layouts: readonly (Layout | null)[];
  viewport: Viewport | null;
};

type Latest = Ref<LatestState>;

/* Keeps a ref that always holds the newest values, updated after each commit. */
function useLatest(value: LatestState): Latest {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

/* Keeps the tallest height a page has had on this screen size. Its steps can reveal and hide
 * content, and the pages below must not jump up and down with it. */
function mergeLayout(
  current: readonly (Layout | null)[],
  index: number,
  measured: Layout,
): readonly (Layout | null)[] {
  const previous = current[index];
  const layout: Layout = {
    ...measured,
    stage:
      previous && previous.viewport === measured.viewport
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

function buildTrack(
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

function useSiteGeometry(deck: DeckDefinition, refs: SiteRefs) {
  const viewport = useViewport(refs.probe, refs.trackElement);
  const [layouts, setLayouts] = useState<readonly (Layout | null)[]>(() =>
    deck.slides.map(() => null),
  );
  const measured = layouts.every((layout) => layout !== null);
  const onLayout = useCallback(
    (index: number, layout: Layout) =>
      setLayouts((current) => mergeLayout(current, index, layout)),
    [],
  );
  const track = useMemo(
    () => (viewport && measured ? buildTrack(deck, layouts, viewport) : null),
    [deck, layouts, measured, viewport],
  );
  return { viewport, layouts, measured, track, onLayout };
}

type SiteGeometry = ReturnType<typeof useSiteGeometry>;

function initialViews(deck: DeckDefinition, reduced: boolean): readonly View[] {
  return deck.slides.map((slide) => ({
    step: reduced ? slide.steps - 1 : 0,
    active: false,
    front: false,
  }));
}

function usePageScroll(refs: SiteRefs, latest: Latest) {
  const pageTop = useCallback(
    (index: number, step: number) => {
      const { track, reduced } = latest.current;
      if (reduced || !track)
        return (
          refs.sections.current[index]!.getBoundingClientRect().top +
          window.scrollY
        );
      return (
        refs.trackElement.current!.getBoundingClientRect().top +
        window.scrollY +
        positionOf(track, index, step)
      );
    },
    [latest, refs],
  );
  const scrollToPage = useCallback(
    (index: number, step: number, behavior: ScrollBehavior) =>
      window.scrollTo({ top: pageTop(index, step), behavior }),
    [pageTop],
  );
  return { pageTop, scrollToPage };
}

type PageFrame = {
  reduced: boolean;
  track: Track | null;
  viewport: Viewport;
  layouts: readonly (Layout | null)[];
  y: number;
};

function staticPageView(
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

/* Writes the page's scroll variables when they change, and returns the page's view. */
type TrackPageArgs = {
  section: HTMLElement;
  index: number;
  track: Track;
  layouts: readonly (Layout | null)[];
  y: number;
  written: Ref<string[]>;
};

/* Writes the page's scroll variables, unless they already hold these values. */
function writePageVariables(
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
function trackPageView(args: TrackPageArgs) {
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

function measurePage(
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

function nextViews(current: readonly View[], next: readonly View[]) {
  if (next.every((view, index) => sameView(view, current[index])))
    return current;
  return next.map((view, index) =>
    sameView(view, current[index]) ? current[index] : view,
  );
}

/* Shows the front page in the address bar and the document title. */
function syncFrontPage(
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

function usePageUpdate(
  deck: DeckDefinition,
  routes: SlideRoutes,
  refs: SiteRefs,
  latest: Latest,
  setViews: Dispatch<SetStateAction<readonly View[]>>,
) {
  return useCallback(() => {
    const { track, reduced, viewport, layouts } = latest.current;
    if (!viewport || (!reduced && !track)) return;
    const y = -refs.trackElement.current!.getBoundingClientRect().top;
    if (track?.column && refs.columnElement.current) {
      refs.columnElement.current.style.transform = `translate3d(0, ${-columnOffset(track, y)}px, 0)`;
    }
    const frame: PageFrame = { reduced, track, viewport, layouts, y };
    const next = deck.slides.map(
      (slide, index): View => measurePage(refs, slide, index, frame),
    );
    syncFrontPage(next, refs, deck, routes);
    setViews((current) => nextViews(current, next));
  }, [deck, refs, routes, latest, setViews]);
}

function useScrollToHash(
  deck: DeckDefinition,
  routes: SlideRoutes,
  scrollToPage: (index: number, step: number, behavior: ScrollBehavior) => void,
  update: () => void,
) {
  return useCallback(
    (hash: string) => {
      const target = parseSiteHash(routes, hash);
      const index = target
        ? deck.slides.findIndex((slide) => slide.id === target.slideId)
        : 0;
      scrollToPage(index, target?.step ?? 0, 'instant');
      update();
    },
    [deck, routes, scrollToPage, update],
  );
}

type EntryArgs = {
  refs: SiteRefs;
  layouts: readonly (Layout | null)[];
  measured: boolean;
  track: Track | null;
  reduced: boolean;
  pageTop: (index: number, step: number) => number;
  scrollToHash: (hash: string) => void;
  update: () => void;
  setReady: (ready: boolean) => void;
};

/* On the first layout, enters at the URL's page. After a later layout, keeps the reader on the page
 * they were looking at. */
function useEntryScroll({
  refs,
  layouts,
  measured,
  track,
  reduced,
  pageTop,
  scrollToHash,
  update,
  setReady,
}: EntryArgs) {
  const geometry = reduced ? (measured ? layouts : null) : track;
  useLayoutEffect(() => {
    if (!geometry) return;
    if (!refs.started.current) {
      refs.started.current = true;
      scrollToHash(window.location.hash);
      setReady(true);
    } else if (refs.anchor.current) {
      const { index, local, reduced: anchored } = refs.anchor.current;
      const current = reduced || !track;
      window.scrollTo({
        top: pageTop(index, 0) + (anchored === current ? local : 0),
        behavior: 'instant',
      });
    }
    update();
  }, [geometry, reduced, track, pageTop, scrollToHash, update, refs, setReady]);
}

type GoTo = (target: number, step: number) => void;

function jumpTo(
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
function pageActions(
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

function usePresentationActions(
  deck: DeckDefinition,
  routes: SlideRoutes,
  scrollToPage: (index: number, step: number, behavior: ScrollBehavior) => void,
  latest: Latest,
) {
  return useMemo(() => {
    const go: GoTo = (target, step) => {
      if (target < 0 || target >= deck.slides.length) return;
      scrollToPage(target, step, latest.current.reduced ? 'instant' : 'smooth');
    };
    return deck.slides.map((_, index) =>
      pageActions(deck, routes, index, go, latest),
    );
  }, [deck, routes, scrollToPage, latest]);
}

type PageStateArgs = {
  deck: DeckDefinition;
  routes: SlideRoutes;
  reduced: boolean;
  refs: SiteRefs;
  geometry: SiteGeometry;
};

function usePageState(args: PageStateArgs) {
  const { deck, routes, reduced, refs, geometry } = args;
  const { viewport, layouts, measured, track } = geometry;
  const [views, setViews] = useState(() => initialViews(deck, reduced));
  const [ready, setReady] = useState(false);
  const latest = useLatest({ track, reduced, views, layouts, viewport });
  const { pageTop, scrollToPage } = usePageScroll(refs, latest);
  const update = usePageUpdate(deck, routes, refs, latest, setViews);
  const scrollToHash = useScrollToHash(deck, routes, scrollToPage, update);
  useEntryScroll({
    refs,
    layouts,
    measured,
    track,
    reduced,
    pageTop,
    scrollToHash,
    update,
    setReady,
  });
  useScrollUpdates(update);
  useManualScrollRestoration();
  useHashNavigation(scrollToHash);
  useSnapToPage(ready && !reduced ? track : null, refs.trackElement);
  const actions = usePresentationActions(deck, routes, scrollToPage, latest);
  return { views, ready, actions };
}

type SiteState = SiteGeometry &
  ReturnType<typeof usePageState> & {
    deck: DeckDefinition;
    routes: SlideRoutes;
    reduced: boolean;
    refs: SiteRefs;
    minScale: number;
  };

function SiteView({
  deck: source,
  presentationHref,
  minScale = MIN_SCALE,
  motion: requested,
}: Readonly<Omit<SiteProps, 'locale'>>) {
  const systemReduced = useReducedMotion();
  const reduced = requested ? requested === 'reduced' : systemReduced;
  const { locale } = useI18n();
  // Links come from the source deck so they stay the same in every language.
  const deck = useMemo(() => localizeDeck(source, locale), [source, locale]);
  const routes = useMemo(() => createSlideRoutes(source), [source]);
  const refs = useSiteRefs();
  const geometry = useSiteGeometry(deck, refs);
  const pages = usePageState({ deck, routes, reduced, refs, geometry });
  const site: SiteState = {
    ...geometry,
    ...pages,
    deck,
    routes,
    reduced,
    refs,
    minScale,
  };
  return <SiteFrame site={site} presentationHref={presentationHref} />;
}

function PresentationLink({ href }: { href: string }) {
  const { t } = useI18n();
  return (
    <a className="immersite-presentation" href={href}>
      {t('site.present')}
    </a>
  );
}

type FrameProps = { site: SiteState; presentationHref?: string };

/* The front page, and the step it is on. */
function frontPage(site: SiteState) {
  const frontIndex = site.views.findIndex((view) => view.front);
  const front = site.deck.slides[Math.max(0, frontIndex)];
  const frontStep =
    site.reduced || frontIndex < 0 ? 0 : site.views[frontIndex].step;
  return { front, frontStep };
}

function SiteFrame(props: FrameProps) {
  const { site, presentationHref } = props;
  const { deck, routes, reduced, ready, refs } = site;
  const { front, frontStep } = frontPage(site);
  const motion = reduced ? 'reduced' : 'animated';
  return (
    <SiteContext.Provider value={motion}>
      <div
        className="immersite"
        data-deck={deck.id}
        data-motion={motion}
        data-ready={ready || undefined}
      >
        <div className="immersite-probe" ref={refs.probe} aria-hidden />
        <SiteTrack site={site} />
        {presentationHref !== undefined && (
          <PresentationLink
            href={presentationHref + slideHref(routes, front.id, frontStep)}
          />
        )}
      </div>
    </SiteContext.Provider>
  );
}

function SiteTrack({ site }: { site: SiteState }) {
  const { reduced, track, refs } = site;
  return (
    <div
      className="immersite-track"
      ref={refs.trackElement}
      style={!reduced && track ? { height: track.height } : undefined}
    >
      <SitePages site={site} />
    </div>
  );
}

function PageList({ site }: { site: SiteState }) {
  const { deck, reduced, track, viewport } = site;
  if (!viewport) return null;
  return deck.slides.map((slide, index) => (
    <SitePage
      key={String(slide.id)}
      deck={deck}
      index={index}
      slug={site.routes.slides.get(slide.id)!.slug}
      viewport={viewport}
      reduced={reduced}
      segment={reduced ? null : (track?.segments[index] ?? null)}
      view={site.views[index]}
      actions={site.actions[index]}
      onLayout={site.onLayout}
      sections={site.refs.sections}
      minScale={site.minScale}
      column={Boolean(track?.column)}
    />
  ));
}

function SitePages({ site }: { site: SiteState }) {
  const { reduced, track, viewport, refs } = site;
  if (!viewport || reduced || !track?.column) return <PageList site={site} />;
  // Column mode: the pages sit in one column, which moves behind a window the height of the screen.
  return (
    <div className="immersite-window" style={{ height: viewport.height }}>
      <div
        className="immersite-column"
        ref={refs.columnElement}
        style={{ height: track.column.height }}
      >
        <PageList site={site} />
      </div>
    </div>
  );
}
