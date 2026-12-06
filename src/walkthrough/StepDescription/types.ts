import type { ReactNode } from 'react';

export type StepDescriptionProps = {
  title: string;
  step: number;
  count: number;
  children?: ReactNode;
};
