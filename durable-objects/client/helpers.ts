import type { RoomState } from '../state.js';
import type { RoomLink } from './types.js';

export const PING_MS = 30000;

/** The WebSocket URL for a route on this origin, e.g. `/talk/api/live`. */
export function presenterRoomUrl(path: string): string {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${scheme}://${location.host}${path}`;
}

/* Opens the room's socket. It pings while open, and reconnects after a growing delay when it closes. */
export function connectRoom(
  url: string,
  link: RoomLink,
  onState: (state: RoomState) => void,
) {
  link.socket = new WebSocket(url);
  link.socket.onopen = () => {
    link.retry = 1000;
    link.ping = window.setInterval(() => {
      if (link.socket?.readyState === WebSocket.OPEN) link.socket.send('ping');
    }, PING_MS);
  };
  link.socket.onmessage = (event) => {
    if (event.data === 'pong') return;
    try {
      onState(JSON.parse(String(event.data)) as RoomState);
    } catch {}
  };
  link.socket.onclose = () => {
    window.clearInterval(link.ping);
    if (link.closed) return;
    link.reconnect = window.setTimeout(
      () => connectRoom(url, link, onState),
      link.retry,
    );
    link.retry = Math.min(link.retry * 2, 10000);
  };
}

/* The following player has no toolbar and no extras: the presenter's slide is the only thing to show. */
export const NoControls = () => null;
