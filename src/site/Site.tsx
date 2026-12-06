import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { I18nProvider, useI18n } from '../i18n/context.js';
import { localizeDeck } from '../i18n/deck.js';
import type { Locale } from '../i18n/messages.js';
import { createSlideRoutes, slideHref } from '../presentation/routing.js';
import type {
  DeckDefinition,
  PresentationActions,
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
  withHash,
} from './model.js';
import { SitePage } from './SitePage.js';
import {
  columnOffset,
  createColumnTrack,
  createTrack,
  positionOf,
  readPosition,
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

function SiteView({
  deck: source,
  presentationHref,
  minScale = MIN_SCALE,
  motion: requested,
}: Readonly<Omit<SiteProps, 'locale'>>) {
  const systemReduced = useReducedMotion();
  const reduced = requested ? requested === 'reduced' : systemReduced;
  const { locale, t } = useI18n();
  // Links come from the source deck so they stay the same in every language.
  const deck = useMemo(() => localizeDeck(source, locale), [source, locale]);
  const routes = useMemo(() => createSlideRoutes(source), [source]);
  const probe = useRef<HTMLDivElement>(null);
  const trackElement = useRef<HTMLDivElement>(null);
  const columnElement = useRef<HTMLDivElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const written = useRef<string[]>([]);
  const anchor = useRef<Anchor | null>(null);
  const started = useRef(false);
  const shown = useRef(-1);
  const viewport = useViewport(probe, trackElement);
  const [layouts, setLayouts] = useState<readonly (Layout | null)[]>(() =>
    deck.slides.map(() => null),
  );
  const [views, setViews] = useState<readonly View[]>(() =>
    deck.slides.map((slide) => ({
      step: reduced ? slide.steps - 1 : 0,
      active: false,
      front: false,
    })),
  );
  const [ready, setReady] = useState(false);
  const measured = layouts.every((layout) => layout !== null);
  const track = useMemo(
    () =>
      viewport && measured
        ? (viewport.width < viewport.height ? createColumnTrack : createTrack)(
            layouts.map((layout, index) => ({
              steps: deck.slides[index].steps,
              content: layout!.content,
              height: layout!.stage,
            })),
            viewport.height,
          )
        : null,
    [deck, layouts, measured, viewport],
  );
  const latest = useRef({ track, reduced, views, layouts, viewport });
  useLayoutEffect(() => {
    latest.current = { track, reduced, views, layouts, viewport };
  });

  const onLayout = useCallback(
    (index: number, measured: Layout) =>
      setLayouts((current) => {
        const previous = current[index];
        // On one screen size a page keeps the tallest height it has had. Its steps can reveal and hide
        // content, and the pages below must not jump up and down with it.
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
      }),
    [],
  );

  const pageTop = useCallback((index: number, step: number) => {
    const { track, reduced } = latest.current;
    if (reduced || !track)
      return (
        sections.current[index]!.getBoundingClientRect().top + window.scrollY
      );
    return (
      trackElement.current!.getBoundingClientRect().top +
      window.scrollY +
      positionOf(track, index, step)
    );
  }, []);

  const scrollToPage = useCallback(
    (index: number, step: number, behavior: ScrollBehavior) =>
      window.scrollTo({ top: pageTop(index, step), behavior }),
    [pageTop],
  );

  const update = useCallback(() => {
    const { track, reduced, viewport, layouts } = latest.current;
    if (!viewport || (!reduced && !track)) return;
    const y = -trackElement.current!.getBoundingClientRect().top;
    if (track?.column && columnElement.current) {
      columnElement.current.style.transform = `translate3d(0, ${-columnOffset(track, y)}px, 0)`;
    }
    const next = deck.slides.map((slide, index): View => {
      const section = sections.current[index]!;
      let view: View;
      let local: number;
      if (reduced || !track) {
        const rect = section.getBoundingClientRect();
        const middle = viewport.height / 2;
        view = {
          step: slide.steps - 1,
          active: rect.bottom > 0 && rect.top < viewport.height,
          front: rect.top <= middle && rect.bottom > middle,
        };
        local = -rect.top;
      } else {
        const position = readPosition(track, index, y);
        view = {
          step: position.step,
          active: position.visible,
          front: position.front,
        };
        local = y - track.segments[index].start;
        if (position.visible) {
          const scale = layouts[index]!.scale;
          // In column mode the page already sits at its offset, so only the overflow inside it moves.
          const shift = `${((track.column ? 0 : position.offset) - position.inner) / scale}px`;
          const inner = `${position.inner / scale}px`;
          const shared = String(position.shared);
          const settled = String(position.settled);
          const key = `${shift} ${inner} ${shared} ${settled}`;
          if (written.current[index] !== key) {
            written.current[index] = key;
            section.style.setProperty('--immersite-shift', shift);
            section.style.setProperty('--immersite-inner', inner);
            section.style.setProperty('--immersite-shared', shared);
            section.style.setProperty('--immersite-settled', settled);
          }
        }
      }
      section.toggleAttribute('data-visible', view.active);
      section.toggleAttribute('data-front', view.front);
      if (view.front)
        anchor.current = { index, local, reduced: reduced || !track };
      return view;
    });
    const front = next.findIndex((view) => view.front);
    if (started.current && front >= 0 && front !== shown.current) {
      shown.current = front;
      const slide = deck.slides[front];
      const href = siteHref(routes, slide.id);
      if (window.location.hash !== href)
        window.history.replaceState(window.history.state, '', withHash(href));
      document.title = `${slide.title} · ${deck.title}`;
    }
    setViews((current) =>
      next.every((view, index) => sameView(view, current[index]))
        ? current
        : next.map((view, index) =>
            sameView(view, current[index]) ? current[index] : view,
          ),
    );
  }, [deck, routes]);

  const scrollToHash = useCallback(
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

  const reducedGeometry = measured ? layouts : null;
  const geometry = reduced ? reducedGeometry : track;
  useLayoutEffect(() => {
    if (!geometry) return;
    if (!started.current) {
      started.current = true;
      scrollToHash(window.location.hash);
      setReady(true);
    } else if (anchor.current) {
      const { index, local, reduced: anchored } = anchor.current;
      const current = reduced || !track;
      window.scrollTo({
        top: pageTop(index, 0) + (anchored === current ? local : 0),
        behavior: 'instant',
      });
    }
    update();
  }, [geometry, reduced, track, pageTop, scrollToHash, update]);

  useScrollUpdates(update);
  useManualScrollRestoration();
  useHashNavigation(scrollToHash);
  useSnapToPage(ready && !reduced ? track : null, trackElement);

  const frontIndex = views.findIndex((view) => view.front);

  const actions = useMemo(
    () =>
      deck.slides.map((slide, index): PresentationActions => {
        const go = (target: number, step: number) => {
          if (target < 0 || target >= deck.slides.length) return;
          scrollToPage(
            target,
            step,
            latest.current.reduced ? 'instant' : 'smooth',
          );
        };
        const step = () =>
          latest.current.reduced ? null : latest.current.views[index].step;
        return {
          next: () => {
            const current = step();
            if (current !== null && current < slide.steps - 1)
              go(index, current + 1);
            else go(index + 1, 0);
          },
          previous: () => {
            const current = step();
            if (current) go(index, current - 1);
            else go(index - 1, (deck.slides[index - 1]?.steps ?? 1) - 1);
          },
          nextSlide: () => go(index + 1, 0),
          previousSlide: () => go(index - 1, 0),
          jump: (id) => {
            const target = deck.slides.findIndex((item) => item.id === id);
            if (target < 0) return;
            const href = siteHref(routes, id);
            if (window.location.hash !== href)
              window.history.pushState(
                window.history.state,
                '',
                withHash(href),
              );
            go(target, 0);
          },
          restart: () => go(0, 0),
        };
      }),
    [deck, routes, scrollToPage],
  );

  const front = deck.slides[Math.max(0, frontIndex)];
  const frontStep = reduced || frontIndex < 0 ? 0 : views[frontIndex].step;
  const motion = reduced ? 'reduced' : 'animated';
  return (
    <SiteContext.Provider value={motion}>
      <div
        className="immersite"
        data-deck={deck.id}
        data-motion={motion}
        data-ready={ready || undefined}
      >
        <div className="immersite-probe" ref={probe} aria-hidden />
        <div
          className="immersite-track"
          ref={trackElement}
          style={!reduced && track ? { height: track.height } : undefined}
        >
          {(() => {
            const pages =
              viewport &&
              deck.slides.map((slide, index) => (
                <SitePage
                  key={String(slide.id)}
                  deck={deck}
                  index={index}
                  slug={routes.slides.get(slide.id)!.slug}
                  viewport={viewport}
                  reduced={reduced}
                  segment={reduced ? null : (track?.segments[index] ?? null)}
                  view={views[index]}
                  actions={actions[index]}
                  onLayout={onLayout}
                  sections={sections}
                  minScale={minScale}
                  column={Boolean(track?.column)}
                />
              ));
            if (!viewport || reduced || !track?.column) return pages;
            // Column mode: the pages sit in one column, which moves behind a window the height of the screen.
            return (
              <div
                className="immersite-window"
                style={{ height: viewport.height }}
              >
                <div
                  className="immersite-column"
                  ref={columnElement}
                  style={{ height: track.column.height }}
                >
                  {pages}
                </div>
              </div>
            );
          })()}
        </div>
        {presentationHref !== undefined && (
          <a
            className="immersite-presentation"
            href={presentationHref + slideHref(routes, front.id, frontStep)}
          >
            {t('site.present')}
          </a>
        )}
      </div>
    </SiteContext.Provider>
  );
}
