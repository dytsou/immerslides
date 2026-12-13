import { type RefObject, useEffect, useLayoutEffect, useState } from 'react';
import { observeResize } from '../resize.js';
import type { Viewport } from './model.js';
import { snapTarget, type Track } from './track.js';

const SNAP_DURATION = 320;
const REST_DELAY = 150;

/* The visible track width and the probe height, followed through resizes. */
export function useViewport(
  probe: RefObject<HTMLDivElement | null>,
  trackElement: RefObject<HTMLDivElement | null>,
): Viewport | null {
  const [viewport, setViewport] = useState<Viewport | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const width = trackElement.current!.clientWidth;
      const height = Math.round(probe.current!.getBoundingClientRect().height);
      setViewport((current) =>
        current?.width === width && current.height === height
          ? current
          : { width, height },
      );
    };
    return observeResize([probe.current!, trackElement.current!], measure);
  }, [probe, trackElement]);
  return viewport;
}

/* Scroll and resize events update the page positions, at most once per frame. */
export function useScrollUpdates(update: () => void) {
  useEffect(() => {
    let request = 0;
    const schedule = () => {
      if (!request)
        request = requestAnimationFrame(() => {
          request = 0;
          update();
        });
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(request);
    };
  }, [update]);
}

/* The browser's own scroll restoration would fight the page positions, so it is off while mounted. */
export function useManualScrollRestoration() {
  useEffect(() => {
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = restoration;
    };
  }, []);
}

/* Hash changes and history traversal move the site to the matching page. */
export function useHashNavigation(scrollToHash: (hash: string) => void) {
  useEffect(() => {
    const changed = (event: HashChangeEvent) =>
      scrollToHash(new URL(event.newURL).hash);
    const traversed = () => scrollToHash(window.location.hash);
    window.addEventListener('hashchange', changed);
    window.addEventListener('popstate', traversed);
    return () => {
      window.removeEventListener('hashchange', changed);
      window.removeEventListener('popstate', traversed);
    };
  }, [scrollToHash]);
}

export function useScrollRest(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const moving = () => {
      if (!element.hasAttribute('data-scrolling'))
        element.setAttribute('data-scrolling', '');
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        element.removeAttribute('data-scrolling');
      }, REST_DELAY);
    };
    window.addEventListener('scroll', moving, { passive: true });
    return () => {
      window.removeEventListener('scroll', moving);
      clearTimeout(timer);
      element.removeAttribute('data-scrolling');
    };
  }, [root]);
}

/* After a scroll stops, a short glide takes the nearest whole page into place. Pass null to turn it off. */
export function useSnapToPage(
  track: Track | null,
  trackElement: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    if (!track) return;
    const scrollEnd = window.onscrollend !== undefined;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let touching = false;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const snap = () => {
      if (frame || touching) return;
      const from = window.scrollY;
      const y = -trackElement.current!.getBoundingClientRect().top;
      const target = snapTarget(track, y);
      if (target === null) return;
      const start = performance.now();
      const glide = (now: number) => {
        const progress = Math.min(1, (now - start) / SNAP_DURATION);
        window.scrollTo({
          top: from + (target - y) * (1 - (1 - progress) ** 3),
          behavior: 'instant',
        });
        frame = progress < 1 ? requestAnimationFrame(glide) : 0;
      };
      frame = requestAnimationFrame(glide);
    };
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        snap();
      }, 150);
    };
    const moving = () => {
      if (timer !== undefined) settle();
    };
    const press = () => {
      touching = true;
      stop();
    };
    const release = () => {
      touching = false;
      if (!scrollEnd) settle();
    };
    const listeners: [string, () => void][] = [
      scrollEnd ? ['scrollend', settle] : ['scroll', settle],
      ['scroll', moving],
      ['wheel', stop],
      ['keydown', stop],
      ['pointerdown', stop],
      ['touchstart', press],
      ['touchend', release],
      ['touchcancel', release],
    ];
    for (const [type, listener] of listeners)
      window.addEventListener(type, listener, { passive: true });
    return () => {
      stop();
      clearTimeout(timer);
      for (const [type, listener] of listeners)
        window.removeEventListener(type, listener);
    };
  }, [track, trackElement]);
}
