import { StepDescription } from '../walkthrough/StepDescription.js';
import { selectedStep } from '../walkthrough/selectedStep.js';
import { CodeWindow } from './CodeWindow.js';
import { HighlightedCode } from './HighlightedCode.js';
import { type CodeLineRange, validateCodeRanges } from './highlighting.js';

export type { CodeLineRange } from './highlighting.js';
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

/* Each step must point at lines that exist in the code. */
function checkCodeSteps(
  steps: NonNullable<CodeBlockProps['steps']>,
  children: string,
) {
  const lineCount = children.split('\n').length;
  for (const entry of steps) validateCodeRanges(entry.lines, lineCount);
}

/* The code, shown as a walkthrough when it has steps, and plain otherwise. */
export function CodeBlock(props: CodeBlockProps) {
  const { children, filename, language, steps } = props;
  const { step = 0, still = false } = props;
  const focus = selectedStep(steps, step);
  if (steps) checkCodeSteps(steps, children);
  const code = (
    <CodeWindow filename={filename}>
      <HighlightedCode language={language} focus={focus?.lines} still={still}>
        {children}
      </HighlightedCode>
    </CodeWindow>
  );
  if (!focus) return code;
  return (
    <div
      className="immerslides-walkthrough immerslides-code-walkthrough"
      data-step={step}
      data-still={still || undefined}
    >
      {code}
      <StepDescription title={focus.title} step={step} count={steps!.length}>
        {focus.detail}
      </StepDescription>
    </div>
  );
}
