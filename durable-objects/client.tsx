import {
  type DeckDefinition,
  getSlideHref,
  type Locale,
  Player,
  type PlayerControlsProps,
  type SlideId,
} from 'immerslides';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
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

const CueContext = createContext<RoomCue>({ slideId: '', step: 0 });

/** Shows the presenter's slide, locked, while the room's follow switch is on. Otherwise the page
    renders as it is. `room` is null until the first snapshot, and the page renders as it is then. */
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
  const cue = room.cue ?? { slideId: deck.slides[0].id, step: 0 };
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
  const locked = useMemo(() => ({ ...deck, Controls: LockedControls }), [deck]);
  return (
    <CueContext.Provider value={cue}>
      <Player deck={locked} locale={locale} />
    </CueContext.Provider>
  );
}

/* Puts the player back on the console's slide when the player has moved off it. The write is
   deferred: the player writes its own position to the URL in the same commit (immerslides' Player). */
function useHoldAt(
  deck: DeckDefinition,
  cue: RoomCue,
  player: { slideId: SlideId; step: number },
) {
  useEffect(() => {
    if (!deck.slides.some((slide) => String(slide.id) === String(cue.slideId)))
      return;
    const href = getSlideHref(deck, cue.slideId, cue.step);
    if (getSlideHref(deck, player.slideId, player.step) === href) return;
    const timer = window.setTimeout(() => {
      if (location.hash !== href) location.hash = href;
    });
    return () => window.clearTimeout(timer);
  }, [cue, deck, player.slideId, player.step]);
}

function LockedControls({ deck, state }: PlayerControlsProps) {
  const cue = useContext(CueContext);
  useHoldAt(deck, cue, state);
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
  return null;
}
