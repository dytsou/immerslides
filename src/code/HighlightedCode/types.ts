import type { CodeLineRange, highlightLines } from '../highlighting.js';

export type HighlightedCodeProps = {
  children: string;
  language?: string;
  focus?: readonly CodeLineRange[];
  still?: boolean;
};

export type Lines = ReturnType<typeof highlightLines>;

export type Line = Lines[number];
