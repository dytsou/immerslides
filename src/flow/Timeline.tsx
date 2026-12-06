import { StepDescription } from '../walkthrough/StepDescription.js';
import { selectedStep } from '../walkthrough/selectedStep.js';
import { FlowConnector } from './FlowConnector.js';
import { FlowNode } from './FlowNode.js';
import type { FlowStatus, FlowTone } from './types.js';

export type TimelineItem = {
  id?: string;
  title: string;
  detail?: string;
  tone?: FlowTone;
};
export type TimelineStep = {
  title: string;
  detail?: string;
  nodes: readonly string[];
};
export type TimelineProps = {
  items: readonly TimelineItem[];
  steps?: readonly TimelineStep[];
  step?: number;
  still?: boolean;
};

type Focus = TimelineStep | undefined;

function nodeStatus(focused: boolean): FlowStatus {
  return focused ? 'active' : 'idle';
}

/* A timeline has one to three nodes. */
function checkNodeCount(items: readonly TimelineItem[]) {
  if (items.length < 1 || items.length > 3)
    throw new Error(
      'A timeline needs one to three nodes. Split longer flows across pages.',
    );
}

/* Walkthroughs need unique node IDs, and every step must name existing, distinct nodes. */
function checkWalkthrough(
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

type NodeProps = {
  item: TimelineItem;
  index: number;
  count: number;
  focus: Focus;
  focusedNodes: number[];
};

/* One node of the timeline, with the connector that leads to the next node. */
function TimelineNode(props: NodeProps) {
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

/* The ordered list of nodes, with the walkthrough's focused nodes highlighted. */
function TimelineList(props: { items: readonly TimelineItem[]; focus: Focus }) {
  const { items, focus } = props;
  const focusedNodes =
    focus?.nodes.map((id) => items.findIndex((node) => node.id === id)) ?? [];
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

export function Timeline({
  items,
  steps,
  step = 0,
  still = false,
}: TimelineProps) {
  checkNodeCount(items);
  const focus = selectedStep(steps, step);
  if (steps) checkWalkthrough(items, steps);
  if (!focus) return <TimelineList items={items} focus={focus} />;
  return (
    <div
      className="immerslides-walkthrough immerslides-flow-walkthrough"
      data-step={step}
      data-still={still || undefined}
    >
      <div>
        <TimelineList items={items} focus={focus} />
      </div>
      <StepDescription title={focus.title} step={step} count={steps!.length}>
        {focus.detail}
      </StepDescription>
    </div>
  );
}
