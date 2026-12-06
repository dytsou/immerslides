import { FlowConnector } from '../FlowConnector/index.js';
import { FlowNode } from '../FlowNode/index.js';
import { nodeStatus } from './helpers.js';
import type { NodeProps } from './types.js';

/* One node of the timeline, with the connector that leads to the next node. */
export function TimelineNode(props: Readonly<NodeProps>) {
  const { item, index, count, focus, focusedNodes } = props;
  return (
    <li
      data-node={item.id}
      data-focused={focus ? focus.nodes.includes(item.id!) : undefined}
    >
      {index < count - 1 && (
        <FlowConnector
          status={
            focus &&
            focusedNodes.some((node) => node === index || node === index + 1)
              ? 'active'
              : 'idle'
          }
        />
      )}
      <FlowNode
        title={item.title}
        tone={item.tone}
        status={focus ? nodeStatus(focus.nodes.includes(item.id!)) : undefined}
      >
        {item.detail}
      </FlowNode>
    </li>
  );
}
