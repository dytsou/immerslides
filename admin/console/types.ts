import type { DeckDefinition, Locale } from 'immerslides';

import type { ReactNode } from 'react';

export type PresenterAdminConsoleProps = {
  deck: DeckDefinition;
  /** The console's API, e.g. `/talk/admin`. */
  api: string;
  /** The channel shared with the audience pages (PresenterSync, and the chapter announcements). */
  channel: string;
  /** The audience page, so the console can open it in a window. */
  audienceHref?: string;
  /** Extra controls, such as a sign-out form. */
  header?: ReactNode;
  locale?: Locale;
};
