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

/* Saves the cue on the server, so the audience pages can follow it. A failed save is ignored. */
function postCue(api: string, next: Cue) {
  void fetch(`${api}/flags/cue`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slideId: next.slideId, step: next.step }),
  }).catch(() => {});
}

/* The presenter console for this deck: cue changes are saved to the server, and the chapter switches sit
   beside the panels. */
export function PresenterAdminConsole(props: PresenterAdminConsoleProps) {
  const { deck, api, channel, audienceHref, header, locale } = props;
  const [cue, setCue] = useState<Cue | null>(null);
  const publish = useCallback(
    (next: Cue) => {
      setCue(next);
      postCue(api, next);
    },
    [api],
  );
  const panels = deck.chapters?.length ? (
    <ChapterSwitches
      deck={deck}
      api={api}
      channel={channel}
      slideId={cue?.slideId}
    />
  ) : undefined;
  return (
    <PresenterConsole
      deck={deck}
      channel={channel}
      audienceHref={audienceHref}
      header={header}
      locale={locale}
      onCueChange={publish}
      panels={panels}
    />
  );
}
