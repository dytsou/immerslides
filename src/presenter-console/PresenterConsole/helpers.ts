import { getSlideHref } from '../../presentation/routing.js';
import type { DeckDefinition } from '../../presentation/types.js';
import type { usePresenterConsole } from '../usePresenterConsole.js';

/* Opens the audience page at the presenter's current slide, in its own window. */
export function openAudienceAt(
  audienceHref: string,
  deck: DeckDefinition,
  cue: ReturnType<typeof usePresenterConsole>['cue'],
  channel: string,
) {
  const url = new URL(audienceHref, location.href);
  url.hash = getSlideHref(deck, cue.slideId, cue.step);
  window.open(url, `${channel}:audience`);
}
