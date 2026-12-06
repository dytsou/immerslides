import { useState } from 'react';
import type { LiveSlideProps } from './types.js';

/* The slide a live page shows, and whether its entrance is still frozen at the step it started on. */
export function useLiveSlide(
  deck: LiveSlideProps['deck'],
  point: LiveSlideProps['point'],
  frozen: boolean,
) {
  const [entrance, setEntrance] = useState({ step: point.step, frozen });
  if (entrance.frozen && entrance.step !== point.step)
    setEntrance({ step: point.step, frozen: false });
  const slide = deck.slides.find((slide) => slide.id === point.id)!;
  return { slide, entranceFrozen: entrance.frozen };
}
