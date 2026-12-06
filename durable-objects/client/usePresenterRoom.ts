import { useEffect, useState } from 'react';
import type { RoomState } from '../state.js';
import { connectRoom } from './helpers.js';
import type { RoomLink } from './types.js';

/** The room's state, or null until the first snapshot. Reconnects with a growing delay. */
export function usePresenterRoom(url: string): RoomState | null {
  const [state, setState] = useState<RoomState | null>(null);

  useEffect(() => {
    const link: RoomLink = {
      socket: null,
      closed: false,
      retry: 1000,
      ping: 0,
      reconnect: 0,
    };
    connectRoom(url, link, setState);
    return () => {
      link.closed = true;
      window.clearInterval(link.ping);
      window.clearTimeout(link.reconnect);
      link.socket?.close();
    };
  }, [url]);

  return state;
}
