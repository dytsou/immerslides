import { useLayoutEffect, useRef } from 'react';
import type { Latest, LatestState } from './types.js';

/* Keeps a ref that always holds the newest values, updated after each commit. */
export function useLatest(value: LatestState): Latest {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
