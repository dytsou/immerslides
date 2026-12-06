import type { Focus, TimelineItem } from './types.js';

/* The positions of the focused nodes in the list. */
export function useFocusedNodes(
  items: readonly TimelineItem[],
  focus: Focus,
): number[] {
  return (
    focus?.nodes.map((id) => items.findIndex((node) => node.id === id)) ?? []
  );
}
