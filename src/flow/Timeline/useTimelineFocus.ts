import { selectedStep } from '../../walkthrough/selectedStep.js';
import { checkNodeCount, checkWalkthrough } from './helpers.js';
import type { TimelineItem, TimelineStep } from './types.js';

/* The step on show, after checking the nodes and the walkthrough that points at them. */
export function useTimelineFocus(
  items: readonly TimelineItem[],
  steps: readonly TimelineStep[] | undefined,
  step: number,
) {
  checkNodeCount(items);
  const focus = selectedStep(steps, step);
  if (steps) checkWalkthrough(items, steps);
  return focus;
}
