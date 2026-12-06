import { selectedStep } from '../../walkthrough/selectedStep.js';
import { checkCodeSteps } from './helpers.js';
import type { CodeBlockProps } from './types.js';

/* The step on show, after checking that the steps point at lines that exist. */
export function useCodeFocus(
  steps: CodeBlockProps['steps'],
  step: number,
  children: string,
) {
  const focus = selectedStep(steps, step);
  if (steps) checkCodeSteps(steps, children);
  return focus;
}
