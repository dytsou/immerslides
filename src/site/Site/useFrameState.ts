import { frontPage } from './helpers.js';
import type { SiteState } from './types.js';

/* The front page, the step it is on, and the motion layout the frame provides. */
export function useFrameState(site: SiteState) {
  const { front, frontStep } = frontPage(site);
  const motion: 'reduced' | 'animated' = site.reduced ? 'reduced' : 'animated';
  return { front, frontStep, motion };
}
