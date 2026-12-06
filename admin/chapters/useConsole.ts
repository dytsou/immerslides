import { useState } from 'react';

import type { ChapterFlags } from '../../flagship/chapters.js';
import { setChapters } from './helpers.js';
import type { Busy, ConsoleActions } from './types.js';
import { useAnnouncer } from './useAnnouncer.js';
import { useConsoleLoad } from './useConsoleLoad.js';

/* The console's state, and the actions that change it. */
export function useConsole(api: string, channel: string) {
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
