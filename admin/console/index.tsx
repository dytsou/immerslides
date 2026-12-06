import { PresenterConsole } from 'immerslides/presenter';
import { ChapterSwitches } from '../chapters/index.js';
import type { PresenterAdminConsoleProps } from './types.js';
import { usePublishCue } from './usePublishCue.js';

/* The presenter console for this deck: cue changes are saved to the server, and the chapter switches sit
   beside the panels. */
export function PresenterAdminConsole(
  props: Readonly<PresenterAdminConsoleProps>,
) {
  const { deck, api, channel, audienceHref, header, locale } = props;
  const { cue, publish } = usePublishCue(api);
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
            locale={locale}
          />
        ) : undefined
      }
    />
  );
}

export type { PresenterAdminConsoleProps } from './types.js';
