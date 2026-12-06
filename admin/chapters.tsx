import type { DeckDefinition, SlideId } from 'immerslides';
import { useEffect, useRef, useState } from 'react';
import { type ChapterFlags, chapterOfSlides } from '../flagship/chapters.js';
import { openChapterChannel } from '../flagship/client.js';

/* ───────── Chapter switches (console panel) ─────────
   One switch per chapter, and the follow switch for owners. Each change goes to the console's API
   and is announced to every audience tab of this browser at once. */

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

export function ChapterSwitches({
  deck,
  api,
  channel,
  slideId,
}: ChapterSwitchesProps) {
  const [flags, setFlags] = useState<ChapterFlags | null>(null);
  const [follow, setFollow] = useState<boolean | null>(null);
  const [canManage, setCanManage] = useState(false);
  const [busy, setBusy] = useState<Busy>(new Set());
  const [message, setMessage] = useState('');
  const announcer = useRef<ReturnType<typeof openChapterChannel> | null>(null);

  useEffect(() => {
    const link = openChapterChannel(channel);
    announcer.current = link;
    return () => {
      link.close();
      announcer.current = null;
    };
  }, [channel]);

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
  }, [api]);

  const post = async (id: string, shown: boolean) => {
    const res = await fetch(`${api}/flags/${encodeURIComponent(id)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shown }),
    });
    if (res.ok) return true;
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    setMessage(
      body?.error === 'missing-flag'
        ? `No flag for ${id}. Create it with flagship's setup first.`
        : (body?.error ?? `HTTP ${res.status}`),
    );
    return false;
  };

  const setChapters = async (ids: string[], shown: boolean) => {
    setBusy((current) => new Set([...current, ...ids]));
    try {
      const done = await Promise.all(
        ids.map((id) => post(id, shown).then((ok) => (ok ? id : null))),
      );
      const changed = done.filter((id): id is string => id !== null);
      if (changed.length > 0 && flags) {
        const next = {
          ...flags,
          ...Object.fromEntries(changed.map((id) => [id, shown])),
        };
        setFlags(next);
        announcer.current?.announce(next);
      }
    } catch {
      setMessage('Cannot reach the console API');
    } finally {
      setBusy(
        (current) => new Set([...current].filter((id) => !ids.includes(id))),
      );
    }
  };

  const setFollowing = async (shown: boolean) => {
    setBusy((current) => new Set([...current, 'follow']));
    try {
      const res = await fetch(`${api}/flags/follow`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shown }),
      });
      if (res.ok) setFollow(shown);
      else
        setMessage(
          res.status === 403
            ? 'Only the owner can turn following on or off.'
            : `HTTP ${res.status}`,
        );
    } catch {
      setMessage('Cannot reach the console API');
    } finally {
      setBusy(
        (current) => new Set([...current].filter((id) => id !== 'follow')),
      );
    }
  };

  const chapters = chapterOfSlides(deck);
  const chapterIds = (deck.chapters ?? []).map((chapter) => chapter.id);
  const currentChapter =
    slideId === undefined ? undefined : chapters.get(slideId);
  const currentHidden =
    currentChapter !== undefined && flags?.[currentChapter] === false;
  const ready = flags !== null;

  return (
    <section
      className="presenter-panel"
      aria-label="Chapter switches"
      style={{ gridColumn: '1 / -1' }}
    >
      {canManage && (
        <button
          type="button"
          role="switch"
          aria-checked={follow === true}
          disabled={follow === null || busy.has('follow')}
          onClick={() => void setFollowing(!follow)}
        >
          Audience follows the presenter: {follow === true ? 'on' : 'off'}
        </button>
      )}
      {follow !== true && (
        <>
          <div className="presenter-panel-heading">
            <h2>Chapters</h2>
            <span role="status">
              {ready
                ? `${chapterIds.filter((id) => flags?.[id] !== false).length} / ${chapterIds.length} shown`
                : 'Loading…'}
            </span>
            <div>
              <button
                type="button"
                disabled={!ready}
                onClick={() => void setChapters(chapterIds, true)}
              >
                All on
              </button>
              <button
                type="button"
                disabled={!ready}
                onClick={() => void setChapters(chapterIds, false)}
              >
                All off
              </button>
            </div>
          </div>
          {currentHidden && (
            <div role="alert">
              <span>
                The audience cannot see this slide: its chapter is hidden.
              </span>
              <button
                type="button"
                onClick={() => void setChapters([currentChapter], true)}
              >
                Show this chapter
              </button>
            </div>
          )}
          <ol>
            {(deck.chapters ?? []).map((chapter, i) => {
              const value = flags?.[chapter.id];
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={value !== false}
                    disabled={!ready || busy.has(chapter.id)}
                    onClick={() =>
                      void setChapters([chapter.id], value === false)
                    }
                  >
                    {String(i + 1).padStart(2, '0')} {chapter.title}{' '}
                    {busy.has(chapter.id)
                      ? 'switching…'
                      : value === false
                        ? 'hidden'
                        : 'shown'}
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  );
}
