import { type ReactNode, useContext } from 'react';

import type { DeckDefinition } from '../../presentation/types.js';
import { SiteContext } from '../../site/context.js';

/* The defaults when the deck says nothing: the reading view hides the page number on phones, and the
   slide player shows it everywhere. */
const defaults = {
  site: { desktop: true, phone: false },
  slide: { desktop: true, phone: true },
} as const;

/* The deck title (or the footer text you give) and the page number, where the deck's pageNumber option allows it. */
export function FrameFooter({
  footer,
  deck,
  index,
}: Readonly<{
  footer: ReactNode | undefined;
  deck: DeckDefinition;
  index: number;
}>) {
  // The reading view provides SiteContext; the slide player and its previews leave it null.
  const view = useContext(SiteContext) === null ? 'slide' : 'site';
  const setting = deck.pageNumber?.[view];
  const desktop = setting?.desktop ?? defaults[view].desktop;
  const phone = setting?.phone ?? defaults[view].phone;
  return (
    <footer className="immerslides-footer">
      <span>{footer === undefined ? deck.title : footer}</span>
      {(desktop || phone) && (
        <span
          className="immerslides-page-number"
          data-desktop-hidden={desktop ? undefined : ''}
          data-phone-hidden={phone ? undefined : ''}
        >
          {index + 1} / {deck.slides.length}
        </span>
      )}
    </footer>
  );
}
