import { useContext } from 'react';
import { SiteContext } from '../context.js';
import { keyedSteps } from './helpers.js';
import type { SiteStoryProps } from './types.js';

/* The motion layout from the site, and the keyed step list for the story. */
export function useStoryState(steps: SiteStoryProps['steps']) {
  const motion = useContext(SiteContext);
  return { motion, entries: keyedSteps(steps) };
}
