import {
  cueFromHash,
  type DeckDefinition,
  getSlideHref,
  type Locale,
  Player,
} from 'immerslides';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import type { RoomCue, RoomState } from './state.js';

const PING_MS = 30000;

/** The WebSocket URL for a route on this origin, e.g. `/talk/api/live`. */
export function presenterRoomUrl(path: string): string {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${scheme}://${location.host}${path}`;
}

/** The room's state, or null until the first snapshot. Reconnects with a growing delay. */
export function usePresenterRoom(url: string): RoomState | null {
  const [state, setState] = useState<RoomState | null>(null);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let closed = false;
    let retry = 1000;
    let ping = 0;
    let reconnect = 0;
    const connect = () => {
      socket = new WebSocket(url);
      socket.onopen = () => {
        retry = 1000;
        ping = window.setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) socket.send('ping');
        }, PING_MS);
      };
      socket.onmessage = (event) => {
        if (event.data === 'pong') return;
        try {
          setState(JSON.parse(String(event.data)) as RoomState);
        } catch {}
      };
      socket.onclose = () => {
        window.clearInterval(ping);
        if (closed) return;
        reconnect = window.setTimeout(connect, retry);
        retry = Math.min(retry * 2, 10000);
      };
    };
    connect();
    return () => {
      closed = true;
      window.clearInterval(ping);
      window.clearTimeout(reconnect);
      socket?.close();
    };
  }, [url]);

  return state;
}

/** Shows the presenter's slide while the room's follow switch is on; otherwise the page as it is.
    `room` is null until the first snapshot, and the page renders as it is until then. Until the
    room has a cue, the page's own address decides, so a reload or a shared link lands on its slide. */
export function PresenterFollow({
  deck,
  room,
  locale,
  children,
}: {
  deck: DeckDefinition;
  room: RoomState | null;
  locale?: Locale;
  children: ReactNode;
}) {
  if (room === null || !room.follow) return <>{children}</>;
  const cue = room.cue ??
    cueFromHash(deck, location.hash) ?? { slideId: deck.slides[0].id, step: 0 };
  return (
    <>
      <style>
        {'html[data-follow] .presentation-controls { display: none; }'}
      </style>
      <FollowingPlayer deck={deck} cue={cue} locale={locale} />
    </>
  );
}

function FollowingPlayer({
  deck,
  cue,
  locale,
}: {
  deck: DeckDefinition;
  cue: RoomCue;
  locale?: Locale;
}) {
  useAddressFollowsCue(deck, cue);
  useQuietKeys();
  const quiet = useMemo(() => ({ ...deck, Controls: NoControls }), [deck]);
  return <Player deck={quiet} cue={cue} locale={locale} />;
}

/* The address names the cue, so a reload or a shared link lands on it. replaceState writes no history
   entry and fires no hashchange, so the player (which ignores its URL while controlled) is not moved. */
function useAddressFollowsCue(deck: DeckDefinition, cue: RoomCue) {
  useEffect(() => {
    const href = getSlideHref(deck, cue.slideId, cue.step);
    if (location.hash === href) return;
    const url = new URL(location.href);
    url.hash = href;
    history.replaceState(history.state, '', url);
  }, [deck, cue.slideId, cue.step]);
}

/* While following, every key is swallowed except Escape and F (fullscreen). */
function useQuietKeys() {
  useEffect(() => {
    document.documentElement.dataset.follow = '';
    const swallow = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key.toLowerCase() === 'f') return;
      event.preventDefault();
    };
    window.addEventListener('keydown', swallow, { capture: true });
    return () => {
      delete document.documentElement.dataset.follow;
      window.removeEventListener('keydown', swallow, { capture: true });
    };
  }, []);
}

/* The following player has no toolbar and no extras: the presenter's slide is the only thing to show. */
const NoControls = () => null;
