import type { DeckDefinition } from 'immerslides';
import { useMemo } from 'react';
import { hiddenChapters, visibleDeck } from '../chapters.js';
import { useChapterFlags } from '../client.js';
import type { GatedOptions } from './types.js';

export function useShownDeck(deck: DeckDefinition, options: GatedOptions) {
  const flags = useChapterFlags({
    endpoint: options.endpoint,
    channel: options.channel,
  });
  const shown = useMemo(
    () =>
      flags === null
        ? null
        : visibleDeck(deck, flags, { comingSoon: options.comingSoon }),
    [flags, deck, options.comingSoon],
  );
  return { shown, key: flags === null ? null : hiddenChapters(deck, flags) };
}
