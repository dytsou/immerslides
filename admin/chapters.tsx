import type { DeckDefinition, SlideId } from 'immerslides';
import { useEffect, useRef, useState } from 'react';
import {
  type ChapterFlags,
  chapterOfSlides,
  isShown,
} from '../flagship/chapters.js';
import { openChapterChannel } from '../flagship/client.js';

export type ChapterSwitchesProps = {
  deck: DeckDefinition;
  /** The console's API, e.g. `/talk/admin`. */
  api: string;
  /** The channel the audience pages listen on: the same name as PresenterSync uses. */
  channel: string;
  /** The slide the presenter is on, to warn when the audience cannot see it. */
  slideId?: SlideId;
};

type Busy = ReadonlySet<string>;

/* What the console needs to change the flags: the server, the current flags, and the setters. */
type ConsoleActions = {
  api: string;
  flags: ChapterFlags | null;
  setFlags: (flags: ChapterFlags | null) => void;
  setFollow: (follow: boolean) => void;
  setBusy: (update: (current: Busy) => Busy) => void;
  setMessage: (message: string) => void;
  announce: (flags: ChapterFlags) => void;
};

/* Saves one flag. Returns the message to show when it fails, or null when it is saved. */
async function postFlag(
  api: string,
  id: string,
  shown: boolean,
): Promise<string | null> {
  const res = await fetch(`${api}/flags/${encodeURIComponent(id)}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shown }),
  });
  if (res.ok) return null;
  const body = (await res.json().catch(() => null)) as {
    error?: string;
  } | null;
  return body?.error === 'missing-flag'
    ? `No flag for ${id}. Create it with flagship's setup first.`
    : (body?.error ?? `HTTP ${res.status}`);
}

/* Turns the chapters on or off, then tells the audience pages what changed. */
async function setChapters(c: ConsoleActions, ids: string[], shown: boolean) {
  c.setBusy((current) => new Set([...current, ...ids]));
  try {
    const done = await Promise.all(
      ids.map(async (id) => {
        const error = await postFlag(c.api, id, shown);
        if (error !== null) c.setMessage(error);
        return error === null ? id : null;
      }),
    );
    const changed = done.filter((id): id is string => id !== null);
    if (changed.length > 0 && c.flags) {
      const next = {
        ...c.flags,
        ...Object.fromEntries(changed.map((id) => [id, shown])),
      };
      c.setFlags(next);
      c.announce(next);
    }
  } catch {
    c.setMessage('Cannot reach the console API');
  } finally {
    c.setBusy(
      (current) => new Set([...current].filter((id) => !ids.includes(id))),
    );
  }
}

/* Turns audience following on or off. Only the owner may. */
async function setFollowing(c: ConsoleActions, shown: boolean) {
  c.setBusy((current) => new Set([...current, 'follow']));
  try {
    const res = await fetch(`${c.api}/flags/follow`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shown }),
    });
    if (res.ok) c.setFollow(shown);
    else
      c.setMessage(
        res.status === 403
          ? 'Only the owner can turn following on or off.'
          : `HTTP ${res.status}`,
      );
  } catch {
    c.setMessage('Cannot reach the console API');
  } finally {
    c.setBusy(
      (current) => new Set([...current].filter((id) => id !== 'follow')),
    );
  }
}

/* Reads the flags, the follow switch, and whether this session may manage them. */
type LoadArgs = {
  api: string;
  setFlags: (flags: ChapterFlags | null) => void;
  setFollow: (follow: boolean | null) => void;
  setCanManage: (canManage: boolean) => void;
  setMessage: (message: string) => void;
};

/* Reads the flags, the follow switch, and whether this session may manage them. */
function useConsoleLoad(args: LoadArgs) {
  const { api, setFlags, setFollow, setCanManage, setMessage } = args;
  useEffect(() => {
    let alive = true;
    const read = async (path: string) => {
      const res = await fetch(`${api}${path}`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      return res.ok ? ((await res.json()) as Record<string, unknown>) : null;
    };
    read('/flags')
      .then((body) => alive && setFlags((body?.flags as ChapterFlags) ?? null))
      .catch(() => alive && setMessage('Cannot reach the console API'));
    read('/room')
      .then(
        (body) =>
          alive &&
          setFollow(typeof body?.follow === 'boolean' ? body.follow : null),
      )
      .catch(() => {});
    read('/session')
      .then((body) => alive && setCanManage(body?.canManage === true))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [api, setFlags, setFollow, setCanManage, setMessage]);
}

/* The console's state, and the actions that change it. */
/* The channel the console announces chapter flags on, closed when the console goes away. */
function useAnnouncer(channel: string) {
  const announcer = useRef<ReturnType<typeof openChapterChannel> | null>(null);
  useEffect(() => {
    const link = openChapterChannel(channel);
    announcer.current = link;
    return () => {
      link.close();
      announcer.current = null;
    };
  }, [channel]);
  return announcer;
}

/* The console's state, and the actions that change it. */
function useConsole(api: string, channel: string) {
  const [flags, setFlags] = useState<ChapterFlags | null>(null);
  const [follow, setFollow] = useState<boolean | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [busy, setBusy] = useState<Busy>(new Set());
  const [message, setMessage] = useState('');
  const announcer = useAnnouncer(channel);
  useConsoleLoad({ api, setFlags, setFollow, setCanManage, setMessage });
  const actions: ConsoleActions = {
    api,
    flags,
    setFlags,
    setFollow,
    setBusy,
    setMessage,
    announce: (next) => announcer.current?.announce(next),
  };
  const setSome = (ids: string[], shown: boolean) =>
    void setChapters(actions, ids, shown);
  return { flags, follow, canManage, busy, message, setSome, actions };
}

/* What the console shows for these flags: the chapter IDs, the chapter the presenter is on if the
   audience cannot see it, and whether the flags have loaded. */
function chapterView(
  deck: DeckDefinition,
  slideId: SlideId | undefined,
  flags: ChapterFlags | null,
) {
  const chapters = chapterOfSlides(deck);
  const chapterIds = (deck.chapters ?? []).map((chapter) => chapter.id);
  const current = slideId === undefined ? undefined : chapters.get(slideId);
  const hiddenChapter =
    current !== undefined && flags?.[current] === false ? current : undefined;
  return { chapterIds, hiddenChapter, ready: flags !== null };
}

function FollowToggle({
  follow,
  busy,
  onToggle,
}: {
  follow: boolean | null;
  busy: Busy;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={follow === true}
      disabled={follow === null || busy.has('follow')}
      onClick={onToggle}
    >
      Audience follows the presenter: {follow === true ? 'on' : 'off'}
    </button>
  );
}

function ChapterHeading({
  ready,
  flags,
  chapterIds,
  onSetAll,
}: {
  ready: boolean;
  flags: ChapterFlags | null;
  chapterIds: string[];
  onSetAll: (shown: boolean) => void;
}) {
  return (
    <div className="presenter-panel-heading">
      <h2>Chapters</h2>
      <span role="status">
        {ready
          ? `${chapterIds.filter((id) => isShown(flags ?? {}, id)).length} / ${chapterIds.length} shown`
          : 'Loading…'}
      </span>
      <div>
        <button type="button" disabled={!ready} onClick={() => onSetAll(true)}>
          All on
        </button>
        <button type="button" disabled={!ready} onClick={() => onSetAll(false)}>
          All off
        </button>
      </div>
    </div>
  );
}

function HiddenWarning({ onShow }: { onShow: () => void }) {
  return (
    <div role="alert">
      <span>The audience cannot see this slide: its chapter is hidden.</span>
      <button type="button" onClick={onShow}>
        Show this chapter
      </button>
    </div>
  );
}

type ItemsProps = {
  deck: DeckDefinition;
  flags: ChapterFlags | null;
  ready: boolean;
  busy: Busy;
  onSet: (id: string, shown: boolean) => void;
};

/* One chapter's switch: its number, its title, and whether it is shown. */
function ChapterItem({
  index,
  id,
  title,
  flags,
  ready,
  busy,
  onSet,
}: Omit<ItemsProps, 'deck'> & { index: number; id: string; title: string }) {
  const value = flags?.[id];
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={isShown(flags ?? {}, id)}
        disabled={!ready || busy.has(id)}
        onClick={() => onSet(id, value === false)}
      >
        {String(index + 1).padStart(2, '0')} {title}{' '}
        {busy.has(id) ? 'switching…' : value === false ? 'hidden' : 'shown'}
      </button>
    </li>
  );
}

function ChapterItems(props: ItemsProps) {
  const { deck, flags, ready, busy, onSet } = props;
  return (
    <ol>
      {(deck.chapters ?? []).map((chapter, i) => (
        <ChapterItem
          key={chapter.id}
          index={i}
          id={chapter.id}
          title={chapter.title}
          flags={flags}
          ready={ready}
          busy={busy}
          onSet={onSet}
        />
      ))}
    </ol>
  );
}

/* The heading, the warning for a hidden chapter, and the chapter switches. */
type PanelProps = {
  deck: DeckDefinition;
  slideId: SlideId | undefined;
  flags: ChapterFlags | null;
  busy: Busy;
  setSome: (ids: string[], shown: boolean) => void;
};

/* The heading, the warning for a hidden chapter, and the chapter switches. */
function ChapterPanel(props: PanelProps) {
  const { deck, slideId, flags, busy, setSome } = props;
  const { chapterIds, hiddenChapter, ready } = chapterView(
    deck,
    slideId,
    flags,
  );
  return (
    <>
      <ChapterHeading
        ready={ready}
        flags={flags}
        chapterIds={chapterIds}
        onSetAll={(shown) => setSome(chapterIds, shown)}
      />
      {hiddenChapter !== undefined && (
        <HiddenWarning onShow={() => setSome([hiddenChapter], true)} />
      )}
      <ChapterItems
        deck={deck}
        flags={flags}
        ready={ready}
        busy={busy}
        onSet={(id, shown) => setSome([id], shown)}
      />
    </>
  );
}

/* The console: the follow switch, the chapter switches, and any message. */
export function ChapterSwitches(props: ChapterSwitchesProps) {
  const { deck, api, channel, slideId } = props;
  const panel = useConsole(api, channel);
  const { flags, follow, canManage, busy, message, setSome, actions } = panel;
  return (
    <section
      className="presenter-panel"
      aria-label="Chapter switches"
      style={{ gridColumn: '1 / -1' }}
    >
      {canManage && (
        <FollowToggle
          follow={follow}
          busy={busy}
          onToggle={() => void setFollowing(actions, !follow)}
        />
      )}
      {follow !== true && (
        <ChapterPanel
          deck={deck}
          slideId={slideId}
          flags={flags}
          busy={busy}
          setSome={setSome}
        />
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  );
}
