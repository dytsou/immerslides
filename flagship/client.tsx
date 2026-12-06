import { useEffect, useRef, useState } from 'react';
import type { ChapterFlags } from './chapters.js';

/* ───────── Chapter flags on the audience page ─────────
   Polls the chapter API every few seconds, and when the tab comes back. The console also pushes
   new flags over a BroadcastChannel (announceChapterFlags), so an open chapter appears at once in
   every audience tab of this browser. */

/* After a push, polls are ignored for this long: the Worker answers from a cache for a moment, so a
   poll in flight may still carry the old value. */
const PIN_MS = 5000;

/** The chapter API's URL for these chapter IDs. `api` is the route, e.g. `/talk/api/chapters`. */
export function chapterFlagsEndpoint(
  api: string,
  ids: readonly string[],
): string {
  return `${api}?ids=${ids.map(encodeURIComponent).join(',')}`;
}

export type ChapterFlagsOptions = {
  /** The chapter API's URL, from chapterFlagsEndpoint. */
  endpoint: string;
  /** The channel the console announces on. Omit it when the page has no console. */
  channel?: string;
  pollMs?: number;
  /** With no answer by this time, every chapter is shown rather than a blank page. */
  firstLoadMs?: number;
};

/** The live chapter flags. `null` until the first answer (or the first-load timeout), so a hidden
    chapter never flashes on the audience page. */
export function useChapterFlags({
  endpoint,
  channel,
  pollMs = 3000,
  firstLoadMs = 3000,
}: ChapterFlagsOptions): ChapterFlags | null {
  const [flags, setFlags] = useState<ChapterFlags | null>(null);
  const pinnedUntil = useRef(0);

  useEffect(() => {
    let alive = true;
    const apply = (next: ChapterFlags, pin: boolean) => {
      if (!alive) return;
      if (pin) pinnedUntil.current = Date.now() + PIN_MS;
      setFlags((current) =>
        current && sameFlags(current, next) ? current : next,
      );
    };
    const poll = async () => {
      const next = await readFlags(endpoint);
      if (!alive || Date.now() < pinnedUntil.current) return;
      if (next) apply(next, false);
      else setFlags((current) => current ?? {});
    };
    void poll();
    const firstLoad = window.setTimeout(
      () => setFlags((current) => current ?? {}),
      firstLoadMs,
    );
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void poll();
    }, pollMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void poll();
    };
    document.addEventListener('visibilitychange', onVisible);
    const link = channel ? openChapterChannel(channel) : null;
    link?.listen((next) => apply(next, true));
    return () => {
      alive = false;
      window.clearTimeout(firstLoad);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      link?.close();
    };
  }, [endpoint, channel, pollMs, firstLoadMs]);

  return flags;
}

async function readFlags(endpoint: string): Promise<ChapterFlags | null> {
  try {
    const res = await fetch(endpoint, { cache: 'no-store' });
    return res.ok ? ((await res.json()) as ChapterFlags) : null;
  } catch {
    return null;
  }
}

/** Two flag maps show the same deck when every chapter reads the same (a missing flag is shown). */
function sameFlags(a: ChapterFlags, b: ChapterFlags) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => (a[key] ?? true) === (b[key] ?? true));
}

/** The console's end of the channel: announces new flags to every audience tab of this browser. */
export function openChapterChannel(channel: string) {
  const name = `${channel}:chapters`;
  if (typeof BroadcastChannel === 'undefined') {
    return {
      announce: (_flags: ChapterFlags) => {},
      listen: (_onFlags: (flags: ChapterFlags) => void) => {},
      close: () => {},
    };
  }
  const link = new BroadcastChannel(name);
  return {
    announce: (flags: ChapterFlags) => link.postMessage({ flags }),
    listen: (onFlags: (flags: ChapterFlags) => void) => {
      link.onmessage = (event: MessageEvent<{ flags?: ChapterFlags }>) => {
        if (event.data?.flags) onFlags(event.data.flags);
      };
    },
    close: () => link.close(),
  };
}
