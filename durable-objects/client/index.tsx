import type { DeckDefinition, Locale } from 'immerslides';
import type { ReactNode } from 'react';
import type { RoomState } from '../state.js';
import { FollowedPage } from './FollowedPage.js';
import { useFollowCue } from './useFollowCue.js';

/** Shows the presenter's slide while the room's follow switch is on; otherwise the page as it is.
    `room` is null until the first snapshot, and the page renders as it is until then. Until the
    room has a cue, the page's own address decides, so a reload or a shared link lands on its slide. */
export function PresenterFollow(props: {
  deck: DeckDefinition;
  room: RoomState | null;
  locale?: Locale;
  children: ReactNode;
}) {
  const { deck, room, locale, children } = props;
  const cue = useFollowCue(deck, room);
  return cue ? (
    <FollowedPage deck={deck} cue={cue} locale={locale} />
  ) : (
    children
  );
}

export { presenterRoomUrl } from './helpers.js';
export { usePresenterRoom } from './usePresenterRoom.js';
