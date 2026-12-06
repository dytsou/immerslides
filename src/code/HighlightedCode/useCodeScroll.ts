import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../presentation/useReducedMotion.js';
import type { CodeLineRange } from '../highlighting.js';
import { observeOverflow, scrollFocusIntoView } from './helpers.js';
import type { Lines } from './types.js';

/* The block's ref, with the effects that scroll to the focus and track overflow. */
export function useCodeScroll(
  focus: readonly CodeLineRange[] | undefined,
  still: boolean,
  children: string,
  lines: Lines,
) {
  const pre = useRef<HTMLPreElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const element = pre.current;
    if (element) scrollFocusIntoView(element, focus, still || reducedMotion);
  }, [focus, still, reducedMotion, children]);
  useEffect(() => {
    const element = pre.current;
    return element ? observeOverflow(element) : undefined;
  }, [lines]);
  return pre;
}
