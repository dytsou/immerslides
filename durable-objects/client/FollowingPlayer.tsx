import type { DeckDefinition, Locale } from 'immerslides';
import { Player } from 'immerslides';
import type { RoomCue } from '../state.js';
import { useAddressFollowsCue } from './useAddressFollowsCue.js';
import { useQuietDeck } from './useQuietDeck.js';
import { useQuietKeys } from './useQuietKeys.js';

export function FollowingPlayer({
  deck,
  cue,
  locale,
}: Readonly<{
  deck: DeckDefinition;
  cue: RoomCue;
  locale?: Locale;
}>) {
  useAddressFollowsCue(deck, cue);
  useQuietKeys();
  const quiet = useQuietDeck(deck);
  return <Player deck={quiet} cue={cue} locale={locale} />;
}
