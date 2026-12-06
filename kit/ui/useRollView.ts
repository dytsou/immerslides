import type { ReactNode } from 'react';

import { useEffect, useRef, useState } from 'react';

import type { RollView } from './types.js';

/* Which way the content rolls, and the content that is rolling out. */
export function useRollView(rollKey: number, children: ReactNode) {
  const [view, setView] = useState<RollView>({
    key: rollKey,
    dir: 1,
    out: null,
  });
  // The content from the last committed render is what scrolls out.
  const latest = useRef<ReactNode>(children);
  useEffect(() => {
    latest.current = children;
  });
  if (view.key !== rollKey) {
    setView({
      key: rollKey,
      dir: rollKey > view.key ? 1 : -1,
      out: { node: latest.current },
    });
  }
  useEffect(() => {
    if (!view.out) return;
    const t = window.setTimeout(
      () => setView((v) => ({ ...v, out: null })),
      650,
    );
    return () => window.clearTimeout(t);
  }, [view.out]);
  return view;
}
