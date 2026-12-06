import type { DeckDefinition } from '../../presentation/types.js';
import type { usePresenterConsole } from '../usePresenterConsole.js';
import { openAudienceAt } from './helpers.js';

/* Opens the audience page at the presenter's current cue, when the deck has an audience page. */
export function useAudienceOpener(
  audienceHref: string | undefined,
  deck: DeckDefinition,
  cue: ReturnType<typeof usePresenterConsole>['cue'],
  channel: string,
) {
  return () => {
    if (audienceHref) openAudienceAt(audienceHref, deck, cue, channel);
  };
}
