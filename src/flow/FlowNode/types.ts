import type { ReactNode } from 'react';

import type { FlowStatus, FlowTone } from '../types.js';

export type FlowNodeProps = {
  title: ReactNode;
  status?: FlowStatus;
  tone?: FlowTone;
  children?: ReactNode;
};
