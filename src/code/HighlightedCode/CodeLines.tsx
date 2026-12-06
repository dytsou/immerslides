import type { CodeLineRange } from '../highlighting.js';
import { CodeLine } from './CodeLine.js';

import { FocusBands } from './FocusBands.js';
import type { Lines } from './types.js';

export function CodeLines({
  lines,
  focus,
}: Readonly<{
  lines: Lines;
  focus: readonly CodeLineRange[] | undefined;
}>) {
  return (
    <>
      <FocusBands focus={focus} />
      {lines.map((tokens, lineIndex) => {
        const number = lineIndex + 1;
        const focused = focus?.some(
          ([start, end]) => number >= start && number <= end,
        );
        return (
          <CodeLine
            key={number}
            number={number}
            tokens={tokens}
            focused={focused}
            newline={lineIndex < lines.length - 1}
          />
        );
      })}
    </>
  );
}
