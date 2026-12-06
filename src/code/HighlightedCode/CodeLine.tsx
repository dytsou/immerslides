import { Fragment } from 'react';
import { withOffsets } from './helpers.js';
import type { Line } from './types.js';

export function CodeLine({
  number,
  tokens,
  focused,
  newline,
}: Readonly<{
  number: number;
  tokens: Line;
  focused: boolean | undefined;
  newline: boolean;
}>) {
  return (
    <Fragment>
      <span
        className="immerslides-code-line"
        data-line={number}
        data-focused={focused}
      >
        {withOffsets(tokens).map(({ offset, token }) => (
          <span key={offset} className={token.className}>
            {token.text}
          </span>
        ))}
      </span>
      {newline ? '\n' : null}
    </Fragment>
  );
}
