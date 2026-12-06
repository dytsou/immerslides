import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { type ChapterFlags, isShown } from './chapters.js';
import { PIN_MS } from './timing.js';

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

/* Runs `poll` on each interval while the tab is visible, and again as soon as it becomes visible. */
function pollWhileVisible(poll: () => Promise<void>, pollMs: number) {
  const interval = window.setInterval(() => {
    if (document.visibilityState === 'visible') void poll();
  }, pollMs);
  const onVisible = () => {
    if (document.visibilityState === 'visible') void poll();
  };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.clearInterval(interval);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

/** The live chapter flags. `null` until the first answer (or the first-load timeout), so a hidden
    chapter never flashes on the audience page. */
/* Keeps the current flags object when the visible chapters have not changed, so nothing re-renders. */
function keepIfSame(current: ChapterFlags | null, next: ChapterFlags) {
  return current && sameVisibleFlags(current, next) ? current : next;
}

/* Listens for the console's announcements on the channel, and passes each one to `onFlags`. */
function useAnnouncements(
  channel: string | undefined,
  onFlags: (flags: ChapterFlags) => void,
) {
  useEffect(() => {
    const link = channel ? openChapterChannel(channel) : null;
    link?.listen(onFlags);
    return () => link?.close();
  }, [channel, onFlags]);
}

/** The live chapter flags. `null` until the first answer (or the first-load timeout), so a hidden
    chapter never flashes on the audience page. */
/* Console announcements win over the server for a while, so a stale answer does not undo them.
   Returns the time until which the server's answers are held back. */
function useAnnouncedFlags(
  channel: string | undefined,
  setFlags: Dispatch<SetStateAction<ChapterFlags | null>>,
) {
  const pinnedUntil = useRef(0);
  const onAnnounce = useCallback(
    (next: ChapterFlags) => {
      pinnedUntil.current = Date.now() + PIN_MS;
      setFlags((current) => keepIfSame(current, next));
    },
    [setFlags],
  );
  useAnnouncements(channel, onAnnounce);
  return pinnedUntil;
}

/** The live chapter flags. `null` until the first answer (or the first-load timeout), so a hidden
    chapter never flashes on the audience page. */
export function useChapterFlags(
  options: ChapterFlagsOptions,
): ChapterFlags | null {
  const { endpoint, channel, pollMs = 3000, firstLoadMs = 3000 } = options;
  const [flags, setFlags] = useState<ChapterFlags | null>(null);
  const pinnedUntil = useAnnouncedFlags(channel, setFlags);

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      const next = await readFlags(endpoint);
      if (!alive || Date.now() < pinnedUntil.current) return;
      setFlags(next ? (current) => keepIfSame(current, next) : showAll);
    };
    void poll();
    const firstLoad = window.setTimeout(() => setFlags(showAll), firstLoadMs);
    const stopPolling = pollWhileVisible(poll, pollMs);
    return () => {
      alive = false;
      window.clearTimeout(firstLoad);
      stopPolling();
    };
  }, [endpoint, pollMs, firstLoadMs, pinnedUntil]);

  return flags;
}

/* Until an answer arrives, every chapter is shown. Keeps an answer that is already there. */
function showAll(current: ChapterFlags | null): ChapterFlags {
  return current ?? {};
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
function sameVisibleFlags(a: ChapterFlags, b: ChapterFlags) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => isShown(a, key) === isShown(b, key));
}

/** A channel for chapter flags. The console announces on it, and each audience page listens to it. */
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
