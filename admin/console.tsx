import type { DeckDefinition, Locale } from 'immerslides';
import { type Cue, PresenterConsole } from 'immerslides/presenter';
import { type ReactNode, useCallback, useState } from 'react';
import { ChapterSwitches } from './chapters.js';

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

export function PresenterAdminConsole({
  deck,
  api,
  channel,
  audienceHref,
  header,
  locale,
}: PresenterAdminConsoleProps) {
  const [cue, setCue] = useState<Cue | null>(null);

  const publish = useCallback(
    (next: Cue) => {
      setCue(next);
      void fetch(`${api}/flags/cue`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slideId: next.slideId, step: next.step }),
      }).catch(() => {});
    },
    [api],
  );

  return (
    <PresenterConsole
      deck={deck}
      channel={channel}
      audienceHref={audienceHref}
      header={header}
      locale={locale}
      onCueChange={publish}
      panels={
        deck.chapters?.length ? (
          <ChapterSwitches
            deck={deck}
            api={api}
            channel={channel}
            slideId={cue?.slideId}
          />
        ) : undefined
      }
    />
  );
}
