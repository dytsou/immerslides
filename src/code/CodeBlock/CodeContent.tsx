import { CodeWindow } from '../CodeWindow/index.js';
import { HighlightedCode } from '../HighlightedCode/index.js';
import type { CodeLineRange } from '../highlighting.js';

/* The code in its window, with the lines of the current step in focus. */
export function CodeContent(
  props: Readonly<{
    filename: string | undefined;
    language: string | undefined;
    focus: readonly CodeLineRange[] | undefined;
    still: boolean;
    children: string;
  }>,
) {
  const { filename, language, focus, still, children } = props;
  return (
    <CodeWindow filename={filename}>
      <HighlightedCode language={language} focus={focus} still={still}>
        {children}
      </HighlightedCode>
    </CodeWindow>
  );
}
