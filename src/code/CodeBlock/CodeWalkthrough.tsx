import { StepDescription } from '../../walkthrough/StepDescription/index.js';
import { CodeContent } from './CodeContent.js';
import type { CodeBlockProps, CodeStep } from './types.js';

/* The code as a walkthrough: the step's lines are focused, and its explanation sits below. */
export function CodeWalkthrough(
  props: Readonly<{
    filename: CodeBlockProps['filename'];
    language: CodeBlockProps['language'];
    children: string;
    focus: CodeStep;
    step: number;
    count: number;
    still: boolean;
  }>,
) {
  const { filename, language, children, focus, step, count, still } = props;
  return (
    <div
      className="immerslides-walkthrough immerslides-code-walkthrough"
      data-step={step}
      data-still={still || undefined}
    >
      <CodeContent
        filename={filename}
        language={language}
        focus={focus.lines}
        still={still}
      >
        {children}
      </CodeContent>
      <StepDescription title={focus.title} step={step} count={count}>
        {focus.detail}
      </StepDescription>
    </div>
  );
}
