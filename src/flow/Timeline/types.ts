import type { FlowTone } from '../types.js';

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

export type Focus = TimelineStep | undefined;

export type NodeProps = {
  item: TimelineItem;
  index: number;
  count: number;
  focus: Focus;
  focusedNodes: number[];
};
