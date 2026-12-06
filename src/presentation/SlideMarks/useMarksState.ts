import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SlideId } from '../types.js';

/* The marked slides for one playback. They clear when the playback restarts. */
export function useMarksState(generation: number) {
  const [marked, setMarked] = useState<ReadonlySet<SlideId>>(() => new Set());
  useEffect(() => {
    setMarked(new Set());
  }, [generation]);
  const toggle = useCallback(
    (id: SlideId) =>
      setMarked((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );
  return useMemo(() => ({ marked, toggle }), [marked, toggle]);
}
