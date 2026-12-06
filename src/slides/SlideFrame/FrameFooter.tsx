import type { ReactNode } from 'react';

import type { DeckDefinition } from '../../presentation/types.js';

/* The deck title (or the footer text you give) and the page number. */
export function FrameFooter({
  footer,
  deck,
  index,
}: Readonly<{
  footer: ReactNode | undefined;
  deck: DeckDefinition;
  index: number;
}>) {
  return (
    <footer className="immerslides-footer">
      <span>{footer === undefined ? deck.title : footer}</span>
      <span>
        {index + 1} / {deck.slides.length}
      </span>
    </footer>
  );
}
