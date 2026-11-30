import { useEffect, useState } from 'react';

/* Elapsed presenter time. It runs from the moment the console opens, and can be paused or reset. */
export function useTimer() {
  const [timer, setTimer] = useState<{
    startedAt: number | null;
    elapsed: number;
  }>(() => ({
    startedAt: Date.now(),
    elapsed: 0,
  }));
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (timer.startedAt === null) return;
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [timer.startedAt]);
  const elapsed =
    timer.elapsed +
    (timer.startedAt === null ? 0 : Math.max(0, now - timer.startedAt));
  const seconds = Math.floor(elapsed / 1000);
  return {
    running: timer.startedAt !== null,
    time: `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`,
    toggle: () => {
      const t = Date.now();
      setNow(t);
      setTimer((c) =>
        c.startedAt === null
          ? { ...c, startedAt: t }
          : {
              startedAt: null,
              elapsed: c.elapsed + Math.max(0, t - c.startedAt),
            },
      );
    },
    reset: () => {
      const t = Date.now();
      setNow(t);
      setTimer((c) => ({
        elapsed: 0,
        startedAt: c.startedAt === null ? null : t,
      }));
    },
  };
}

export type ConsoleTimer = ReturnType<typeof useTimer>;
