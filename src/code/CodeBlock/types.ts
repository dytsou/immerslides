import type { CodeLineRange } from '../highlighting.js';

export type CodeStep = {
  title: string;
  detail?: string;
  lines: readonly CodeLineRange[];
};

export type CodeBlockProps = {
  children: string;
  filename?: string;
  language?: string;
  steps?: readonly CodeStep[];
  step?: number;
  still?: boolean;
};
