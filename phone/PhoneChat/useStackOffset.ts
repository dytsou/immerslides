import { useLayoutEffect, useRef } from 'react';

/* Keeps the newest messages in view: the stack sits at the bottom of its body once it overflows. */
export function useStackOffset(revealed: {
  incoming: number;
  outgoing: number;
}) {
  const body = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = body.current;
    const s = stack.current;
    if (!b || !s) return;
    const over = Math.max(0, s.scrollHeight - b.clientHeight);
    s.style.transform = `translateY(${-over}px)`;
  }, [revealed.incoming, revealed.outgoing]);
  return { body, stack };
}
