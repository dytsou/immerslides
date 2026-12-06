import { useLayoutEffect, useRef, useState } from 'react';
import { observeResize } from '../../resize.js';

/* Scales the preview's slide to the width of its frame. */
export function useFrameScale(deckWidth: number) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const element = frame.current!;
    const measure = () => setScale(element.clientWidth / deckWidth);
    return observeResize([element], measure);
  }, [deckWidth]);
  return { frame, scale };
}
