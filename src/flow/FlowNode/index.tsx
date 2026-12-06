import type { FlowNodeProps } from './types.js';

export type { FlowStatus, FlowTone } from '../types.js';
export function FlowNode({
  title,
  children,
  tone,
  status,
}: Readonly<FlowNodeProps>) {
  return (
    <div
      className="immerslides-flow-node"
      data-tone={tone}
      data-status={status}
    >
      <b>{title}</b>
      {children && <div className="immerslides-flow-detail">{children}</div>}
    </div>
  );
}

export type { FlowNodeProps } from './types.js';
