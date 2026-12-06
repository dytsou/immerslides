import { CodeContent } from './CodeContent.js';
import { CodeWalkthrough } from './CodeWalkthrough.js';
import type { CodeBlockProps } from './types.js';
import { useCodeFocus } from './useCodeFocus.js';

export type { CodeLineRange } from '../highlighting.js';

/* The code, shown as a walkthrough when it has steps, and plain otherwise. */
export function CodeBlock(props: CodeBlockProps) {
  const { children, filename, language, steps } = props;
  const { step = 0, still = false } = props;
  const focus = useCodeFocus(steps, step, children);
  return focus ? (
    <CodeWalkthrough
      filename={filename}
      language={language}
      focus={focus}
      step={step}
      count={steps!.length}
      still={still}
    >
      {children}
    </CodeWalkthrough>
  ) : (
    <CodeContent
      filename={filename}
      language={language}
      focus={undefined}
      still={still}
    >
      {children}
    </CodeContent>
  );
}

export type { CodeBlockProps, CodeStep } from './types.js';
