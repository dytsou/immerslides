import { parseCue, type RoomChange, type RoomState } from './state.js';

/* ───────── Presenter room (server) ─────────
   Framework-free helpers over the Durable Object binding. The app routes requests to them: the
   audience's WebSocket and snapshot, and the console's cue and follow switch.

   The namespace is typed by shape, not by Cloudflare's types, so this file needs no Workers types.
   Only room.ts (the Durable Object class itself) imports them. */

export type RoomStub = {
  fetch(request: Request): Promise<Response>;
  update(change: RoomChange): Promise<void>;
};
export type RoomNamespace = {
  idFromName(name: string): unknown;
  get(id: unknown): RoomStub;
};
export type RoomEnv = { ROOM: RoomNamespace };

/** The room every page of one deck shares. */
export const DEFAULT_ROOM = 'presenter';

const stub = (env: RoomEnv, name: string) =>
  env.ROOM.get(env.ROOM.idFromName(name));

/** Audience: a WebSocket upgrade gets the state and then every change; a plain GET gets the state. */
export function roomRequest(
  request: Request,
  env: RoomEnv,
  name = DEFAULT_ROOM,
): Promise<Response> {
  return stub(env, name).fetch(request);
}

/** Console: the current state. */
export async function roomSnapshot(
  env: RoomEnv,
  name = DEFAULT_ROOM,
): Promise<RoomState> {
  const res = await stub(env, name).fetch(new Request('https://room.invalid/'));
  return (await res.json()) as RoomState;
}

/** Console: publish the slide the presenter is on. Returns false when the body is not a cue. */
export async function publishCue(
  env: RoomEnv,
  input: unknown,
  name = DEFAULT_ROOM,
): Promise<boolean> {
  const cue = parseCue(input);
  if (!cue) return false;
  await stub(env, name).update({ cue });
  return true;
}

/** Console: turn the follow switch on or off. Every audience page hears it at once. */
export async function setFollow(
  env: RoomEnv,
  shown: boolean,
  name = DEFAULT_ROOM,
): Promise<void> {
  await stub(env, name).update({ follow: shown });
}
