import { Player, Site } from 'immerslides';
import type { GatedPlayerProps, GatedSiteProps } from './types.js';
import { usePlayerGeneration } from './usePlayerGeneration.js';
import { useShownDeck } from './useShownDeck.js';

/** The deck's player, with the hidden chapters left out. */
export function GatedPlayer({ deck, ...options }: GatedPlayerProps) {
  const { shown } = useShownDeck(deck, options);
  const generation = usePlayerGeneration(shown, deck, options.comingSoon);
  return shown ? (
    <Player key={generation} deck={shown} locale={options.locale} />
  ) : null;
}

/** The deck's reading view, with the hidden chapters left out. It remounts when they change. */
export function GatedSite({
  deck,
  presentationHref,
  minScale,
  ...options
}: GatedSiteProps) {
  const { shown, key } = useShownDeck(deck, options);
  return shown ? (
    <Site
      key={key}
      deck={shown}
      presentationHref={presentationHref}
      locale={options.locale}
      minScale={minScale}
    />
  ) : null;
}

export type {
  GatedOptions,
  GatedPlayerProps,
  GatedSiteProps,
} from './types.js';
