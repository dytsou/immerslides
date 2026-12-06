/* ───────── Presenter room state ─────────
   What the console publishes and the audience follows: the slide the presenter is on, and whether
   the audience follows it. Pure: the Durable Object (room.ts) keeps it, and the page reads it. */

/** The slide and step the presenter is on. Slide IDs may be strings or numbers, as in the deck. */
export type RoomCue = { slideId: string | number; step: number };

export type RoomState = { cue: RoomCue | null; follow: boolean };

export type RoomChange = Partial<RoomState>;

export const emptyRoomState: RoomState = { cue: null, follow: false };

export function applyRoomChange(
  state: RoomState,
  change: RoomChange,
): RoomState {
  return { ...state, ...change };
}

/** Reads a cue from untrusted input: a slide ID (a string of at most 100 characters, or a finite
    number) and a whole-number step from 0 up. Anything else is not a cue. */
export function parseCue(input: unknown): RoomCue | null {
  if (typeof input !== 'object' || input === null) return null;
  const { slideId, step } = input as { slideId?: unknown; step?: unknown };
  const idOk =
    (typeof slideId === 'string' &&
      slideId.length > 0 &&
      slideId.length <= 100) ||
    (typeof slideId === 'number' && Number.isFinite(slideId));
  if (!idOk) return null;
  if (!Number.isInteger(step) || (step as number) < 0) return null;
  return { slideId: slideId as string | number, step: step as number };
}
