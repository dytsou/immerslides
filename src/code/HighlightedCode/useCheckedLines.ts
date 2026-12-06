import { type CodeLineRange, validateCodeRanges } from '../highlighting.js';
import { useHighlightedLines } from './useHighlightedLines.js';

/* The highlighted lines, after checking that the focused ranges fit them. */
export function useCheckedLines(
  children: string,
  language: string | undefined,
  focus: readonly CodeLineRange[] | undefined,
) {
  const lines = useHighlightedLines(children, language);
  if (focus) validateCodeRanges(focus, lines.length);
  return lines;
}
