import { TimelineNode } from './TimelineNode.js';
import type { Focus, TimelineItem } from './types.js';
import { useFocusedNodes } from './useFocusedNodes.js';

/* The ordered list of nodes, with the walkthrough's focused nodes highlighted. */
export function TimelineList(
  props: Readonly<{
    items: readonly TimelineItem[];
    focus: Focus;
  }>,
) {
  const { items, focus } = props;
  const focusedNodes = useFocusedNodes(items, focus);
  return (
    <ol
      className="immerslides-timeline"
      data-walkthrough={focus ? true : undefined}
    >
      {items.map((item, index) => (
        <TimelineNode
          key={item.id ?? index}
          item={item}
          index={index}
          count={items.length}
          focus={focus}
          focusedNodes={focusedNodes}
        />
      ))}
    </ol>
  );
}
