import { validateCodeRanges } from '../highlighting.js';
import type { CodeBlockProps } from './types.js';

/* Each step must point at lines that exist in the code. */
export function checkCodeSteps(
  steps: NonNullable<CodeBlockProps['steps']>,
  children: string,
) {
  const lineCount = children.split('\n').length;
  for (const entry of steps) validateCodeRanges(entry.lines, lineCount);
}
