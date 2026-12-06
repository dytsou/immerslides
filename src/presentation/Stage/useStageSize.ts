import { useLayoutEffect, useRef, useState } from 'react';
import { observeResize } from '../../resize.js';
import type { Size } from './types.js';

/* Tracks the frame's size, so each page can scale to fit it. */
export function useStageSize() {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const element = frame.current!;
    const measure = () =>
      setSize({ width: element.clientWidth, height: element.clientHeight });
    return observeResize([element], measure);
  }, []);
  return { frame, size };
}
