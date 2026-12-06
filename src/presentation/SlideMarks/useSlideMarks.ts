import { useContext } from 'react';
import { SlideMarksContext } from './helpers.js';
import type { SlideMarkState } from './types.js';

/** The marks of the nearest SlideMarksProvider, for custom controls. */
export function useSlideMarks(): SlideMarkState {
  const marks = useContext(SlideMarksContext);
  if (!marks) {
    throw new Error('useSlideMarks must be used inside SlideMarksProvider.');
  }
  return marks;
}
