import { useEffect, useRef } from 'react';

import { openChapterChannel } from '../../flagship/client.js';

/* The console's state, and the actions that change it. */
/* The channel the console announces chapter flags on, closed when the console goes away. */
export function useAnnouncer(channel: string) {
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
