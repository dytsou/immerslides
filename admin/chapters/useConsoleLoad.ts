import { useEffect } from 'react';
import type { ChapterFlags } from '../../flagship/chapters.js';
import type { LoadArgs } from './types.js';

/* Reads the flags, the follow switch, and whether this session may manage them. */
export function useConsoleLoad(args: LoadArgs) {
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
