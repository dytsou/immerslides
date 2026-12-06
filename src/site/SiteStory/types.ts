import type { ReactNode } from 'react';

export type SiteStoryProps = {
  steps: readonly { title: string; detail?: ReactNode }[];
  step: number;
  children: ReactNode;
};
