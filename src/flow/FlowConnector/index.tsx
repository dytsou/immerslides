import type { FlowConnectorProps } from './types.js';

export type { FlowStatus } from '../types.js';
export function FlowConnector({
  status = 'idle',
}: Readonly<FlowConnectorProps>) {
  return (
    <span
      className="immerslides-flow-connector"
      data-status={status}
      aria-hidden="true"
    />
  );
}

export type { FlowConnectorProps } from './types.js';
