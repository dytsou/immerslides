import type { DeckDefinition, Locale } from 'immerslides';
import type { RoomCue } from '../state.js';
import { FollowingPlayer } from './FollowingPlayer.js';

/* The page while it follows the presenter: the controls are hidden and the player shows the cue. */
export function FollowedPage(
  props: Readonly<{
    deck: DeckDefinition;
    cue: RoomCue;
    locale?: Locale;
  }>,
) {
  const { deck, cue, locale } = props;
  return (
    <>
      <style>
        {'html[data-follow] .presentation-controls { display: none; }'}
      </style>
      <FollowingPlayer deck={deck} cue={cue} locale={locale} />
    </>
  );
}
