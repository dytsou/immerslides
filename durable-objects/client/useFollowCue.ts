import { cueFromHash, type DeckDefinition } from 'immerslides';
import type { RoomCue, RoomState } from '../state.js';

/* The cue a following page shows, or null when the page renders as it is. Until the room has a cue,
   the page's own address decides. */
export function useFollowCue(
  deck: DeckDefinition,
  room: RoomState | null,
): RoomCue | null {
  if (room === null || !room.follow) return null;
  return (
    room.cue ??
    cueFromHash(deck, location.hash) ?? { slideId: deck.slides[0].id, step: 0 }
  );
}
