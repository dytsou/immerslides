import type { ReactNode } from 'react';
import type { DeckDefinition } from '../../presentation/types.js';
import type { ConsoleTimer } from '../../presentation/useTimer.js';

/* Top bar: the deck title, the clock, and the host's controls. */
export type HeaderProps = Readonly<{
  deck: DeckDefinition;
  timer: ConsoleTimer;
  audienceHref?: string;
  onOpenAudience: () => void;
  header?: ReactNode;
}>;
