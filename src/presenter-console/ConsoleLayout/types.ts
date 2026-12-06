import type { ReactNode } from 'react';
import type {
  DeckDefinition,
  SlideDefinition,
} from '../../presentation/types.js';

import type { ConsoleTimer } from '../../presentation/useTimer.js';
import type { PresenterConsoleState } from '../usePresenterConsole.js';

export type ConsoleLayoutProps = Readonly<{
  deck: DeckDefinition;
  view: PresenterConsoleState;
  timer: ConsoleTimer;
  audienceHref?: string;
  header?: ReactNode;
  panels?: ReactNode;
  onOpenAudience: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (slide: SlideDefinition) => void;
}>;
