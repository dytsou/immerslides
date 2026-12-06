import { useLayoutEffect, useRef } from 'react';

/* Keeps a ref that always holds the newest value, updated after each commit. */
export function useLatest<T>(value: T): { current: T } {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
