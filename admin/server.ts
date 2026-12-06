import {
  type Grant,
  type KVLike,
  KvTokenStore,
  type TokenClaims,
} from '@dytsou/pattern';
import { type AdminLocale, patternAdmin } from '@dytsou/pattern/hono';
import { type Context, Hono } from 'hono';
import {
  DEFAULT_ROOM,
  publishCue,
  type RoomEnv,
  roomSnapshot,
  setFollow,
} from '../durable-objects/server.js';
import {
  type FlagshipEnv,
  type FlagshipOptions,
  listChapterFlags,
  setChapterFlag,
} from '../flagship/server.js';

export type PresenterAdminEnv = FlagshipEnv &
  RoomEnv & {
    /** The Worker's static assets: the console's page and the audience's files. */
    ASSETS: { fetch(request: Request): Promise<Response> };
    PATTERN_SECRET: string;
    /** One record per token (KvTokenStore). */
    TOKENS: KVLike;
  };

type AdminApp = { Bindings: PresenterAdminEnv };

export type PresenterAdminOptions = {
  /** Where the console lives, e.g. `/talk/admin`. Requests under it reach this app. */
  basePath: string;
  /** Heading on the login page. */
  title: string;
  locale?: AdminLocale;
  /** Cookie that carries the token after login. */
  cookieName?: string;
  /** Flag key prefix for the chapter switches. */
  flags?: FlagshipOptions;
  /** The presenter room this console drives. */
  room?: string;
};

const noStore = { 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: noStore });

/** Owner tokens are the grant roots of @dytsou/pattern (kind "delegation"). Presenter tokens are access tokens. */
const isOwner = (claims: TokenClaims) => claims.kind === 'delegation';

/** The path without its trailing slashes. A loop, not a regex, so a long run of slashes stays linear. */
function trimTrailingSlashes(path: string): string {
  let end = path.length;
  while (end > 0 && path[end - 1] === '/') end--;
  return path.slice(0, end);
}

/** The Hono app for the console. Mount it at the root of the Worker. */
export function presenterAdmin(options: PresenterAdminOptions): Hono<AdminApp> {
  const base = trimTrailingSlashes(options.basePath);
  const settings = {
    base,
    flags: options.flags,
    room: options.room ?? DEFAULT_ROOM,
  };
  const app = new Hono<AdminApp>();
  app.route(
    '/',
    patternAdmin<AdminApp>({
      basePath: base,
      locale: options.locale ?? 'en',
      title: options.title,
      cookieName: options.cookieName ?? 'presenter_admin',
      member: {
        grants: [
          { method: 'GET', path: base },
          { method: 'GET', path: `${base}/flags` },
          { method: 'GET', path: `${base}/room` },
          { method: 'POST', path: `${base}/flags/*` },
        ] satisfies Grant[],
      },
      secret: (c) => c.env.PATTERN_SECRET,
      store: (c) => new KvTokenStore(c.env.TOKENS, { requireRecord: true }),
      fallback: async (c, claims) =>
        (await consoleApi(c, claims, settings)) ??
        c.env.ASSETS.fetch(c.req.raw),
    }),
  );
  return app;
}

async function consoleApi(
  c: Context<AdminApp>,
  claims: TokenClaims,
  settings: { base: string; flags?: FlagshipOptions; room: string },
): Promise<Response | undefined> {
  const { base, flags, room } = settings;
  const { pathname } = new URL(c.req.url);
  const get = c.req.method === 'GET';

  if (get && pathname === `${base}/room`) {
    return json(await roomSnapshot(c.env, room));
  }
  if (get && pathname === `${base}/flags`) {
    const result = await listChapterFlags(c.env, flags);
    return result.ok
      ? json({ flags: result.value })
      : json({ error: result.error }, result.status);
  }

  const prefix = `${base}/flags/`;
  if (c.req.method !== 'POST' || !pathname.startsWith(prefix)) return undefined;
  const id = decodeURIComponent(pathname.slice(prefix.length));
  const input = (await c.req.json().catch(() => null)) as {
    shown?: unknown;
  } | null;

  if (id === 'cue') {
    return (await publishCue(c.env, input, room))
      ? json({ ok: true })
      : json({ error: 'bad-body' }, 400);
  }
  if (typeof input?.shown !== 'boolean')
    return json({ error: 'bad-body' }, 400);
  const shown = input.shown;

  if (id === 'follow') {
    if (!isOwner(claims)) return json({ error: 'owner-only' }, 403);
    await setFollow(c.env, shown, room);
    return json({ id, shown });
  }

  const result = await setChapterFlag(c.env, id, shown, flags);
  return result.ok
    ? json({ id, shown })
    : json({ error: result.error }, result.status);
}
