import type { FlowStatus } from '../types.js';

import type { TimelineItem, TimelineStep } from './types.js';

export function nodeStatus(focused: boolean): FlowStatus {
  return focused ? 'active' : 'idle';
}

/* A timeline has one to three nodes. */
export function checkNodeCount(items: readonly TimelineItem[]) {
  if (items.length < 1 || items.length > 3)
    throw new Error(
      'A timeline needs one to three nodes. Split longer flows across pages.',
    );
}

/* Walkthroughs need unique node IDs, and every step must name existing, distinct nodes. */
export function checkWalkthrough(
  items: readonly TimelineItem[],
  steps: readonly TimelineStep[],
) {
  const ids = items.map((item) => item.id);
  if (ids.some((id) => !id?.trim()) || new Set(ids).size !== ids.length)
    throw new Error('Timeline walkthroughs need unique, nonempty node IDs.');
  for (const entry of steps)
    if (
      !entry.nodes.length ||
      new Set(entry.nodes).size !== entry.nodes.length ||
      entry.nodes.some((id) => !ids.includes(id))
    )
      throw new Error('Timeline steps must name existing, distinct nodes.');
}
