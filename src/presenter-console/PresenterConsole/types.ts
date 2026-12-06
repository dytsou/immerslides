import type { ReactNode } from 'react';
import type { Locale } from '../../i18n/messages.js';
import type { DeckDefinition } from '../../presentation/types.js';
import type { Cue } from '../channel.js';

export type PresenterConsoleProps = {
  deck: DeckDefinition;
  /** Must match the channel given to PresenterSync on the audience page. */
  channel: string;
  /** The audience page. The console opens it in a window when this is set. */
  audienceHref?: string;
  /** Extra controls from the host app, such as a sign-out form. The package adds none. */
  header?: ReactNode;
  /** Extra panels from the host app, placed after the notes (for example chapter switches). */
  panels?: ReactNode;
  /** Called after the console's cue changes, for example to publish it to a live room. */
  onCueChange?: (cue: Cue) => void;
  locale?: Locale;
};
