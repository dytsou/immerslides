import { ExternalLink } from 'lucide-react';
import type { DeckDefinition } from '../types.js';

/* The handout link that a deck provides, which opens in a new tab. */
export function HandoutLink({
  handout,
}: Readonly<{
  handout: NonNullable<DeckDefinition['handout']>;
}>) {
  return (
    <a
      className="handout-link"
      href={handout.href}
      target="_blank"
      rel="noreferrer"
    >
      {handout.title}
      <ExternalLink size={16} />
    </a>
  );
}
