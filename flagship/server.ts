import { type ChapterFlags, isShown } from './chapters.js';
import { FLAG_CACHE_TTL_MS } from './timing.js';

/* ───────── Chapter switches on Cloudflare Flagship (server) ─────────
   One boolean flag per chapter, named `<prefix><chapter id>`, with variations on and off and no
   rules. Switching a chapter patches the flag's default variation.

   The audience reads the flag list from the Flagship REST API when the API is configured, and from
   the Flagship binding (`FLAGS`) otherwise. The REST answer is cached for FLAG_CACHE_TTL_MS in each
   isolate, failures included. The console reads and writes through the REST API, so it always
   reads fresh and shows the value it just saved. A flag that is missing, or cannot be evaluated,
   counts as shown (isShown), so the deck keeps working when Flagship does not answer.

   Framework-free: plain Request in, Response out. The app decides the routes. */

export type FlagshipBinding = {
  getBooleanValue(key: string, defaultValue: boolean): Promise<boolean>;
};

export type FlagshipEnv = {
  /** The Flagship binding. The audience's read path when the REST API is not configured. */
  FLAGS?: FlagshipBinding;
  CF_ACCOUNT_ID?: string;
  FLAGSHIP_APP_ID?: string;
  /** Flagship App Read + Write on this app. Only the console's switches need it. */
  CF_API_TOKEN?: string;
};

export type FlagshipOptions = {
  /** Flag key prefix. Default `chapter-`. */
  prefix?: string;
};

export type FlagshipResult<T> =
  | { ok: true; value: T }
  | { ok: false; status: number; error: string };

const DEFAULT_PREFIX = 'chapter-';
/* Chapter IDs from the page are checked only for shape; the flags themselves say what exists. */
const CHAPTER_ID_SHAPE = /^[a-z][a-z0-9-]{0,40}$/;
const noStore = { 'Cache-Control': 'no-store' };

type FlagRecord = {
  key?: string;
  default_variation?: string;
  variations?: Record<string, unknown>;
};
type ApiBody = {
  result?: unknown;
  errors?: { message?: string }[];
} | null;

/* One cache per isolate: a switch made in this isolate is seen here at once, and elsewhere within
   FLAG_CACHE_TTL_MS. A failed read is cached as null for the same time, so an outage costs one
   request per isolate per TTL, not one per poll. */
type CachedFlags = { at: number; flags: ChapterFlags | null };
const isolateFlagCache = new Map<string, CachedFlags>();
const cacheKey = (env: FlagshipEnv, prefix: string) =>
  `${env.FLAGSHIP_APP_ID}:${prefix}`;

const hasApiCredentials = (env: FlagshipEnv) =>
  Boolean(env.CF_API_TOKEN && env.CF_ACCOUNT_ID && env.FLAGSHIP_APP_ID);

async function flagshipApi(
  env: FlagshipEnv,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: ApiBody }> {
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/flagship/apps/${env.FLAGSHIP_APP_ID}${path}`,
    {
      ...init,
      headers: {
        Authorization: `Bearer ${env.CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    },
  );
  const body = (await res.json().catch(() => null)) as ApiBody;
  return { status: res.status, body };
}

/** Chapter flags from the REST API, or null when the API is not configured or does not answer.
    This is the only place that calls the API for reading, so the credentials are checked here. */
async function readFlagsFromApi(
  env: FlagshipEnv,
  prefix: string,
  { fresh }: { fresh: boolean },
): Promise<ChapterFlags | null> {
  if (!hasApiCredentials(env)) return null;
  const key = cacheKey(env, prefix);
  const cached = isolateFlagCache.get(key);
  if (!fresh && cached && Date.now() - cached.at < FLAG_CACHE_TTL_MS) {
    return cached.flags;
  }
  const flags = await fetchFlagList(env, prefix);
  isolateFlagCache.set(key, { at: Date.now(), flags });
  return flags;
}

async function fetchFlagList(
  env: FlagshipEnv,
  prefix: string,
): Promise<ChapterFlags | null> {
  const { status, body } = await flagshipApi(env, '/flags?limit=200').catch(
    () => ({
      status: 0,
      body: null,
    }),
  );
  if (status !== 200) return null;
  const result = body?.result;
  const records: FlagRecord[] = Array.isArray(result)
    ? (result as FlagRecord[])
    : ((result as { flags?: FlagRecord[] } | undefined)?.flags ?? []);
  const flags: Record<string, boolean> = {};
  for (const flag of records) {
    if (!flag.key?.startsWith(prefix) || !flag.default_variation) continue;
    flags[flag.key.slice(prefix.length)] =
      flag.variations?.[flag.default_variation] === true;
  }
  return flags;
}

/** Public: `GET <api>?ids=intro,concepts` → `{ intro: true, concepts: false }`. */
export async function chapterFlagsResponse(
  request: Request,
  env: FlagshipEnv,
  options: FlagshipOptions = {},
): Promise<Response> {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const ids = [
    ...new Set((new URL(request.url).searchParams.get('ids') ?? '').split(',')),
  ]
    .filter((id) => CHAPTER_ID_SHAPE.test(id))
    .slice(0, 32);
  const flags = await readFlagsFromApi(env, prefix, { fresh: false });
  const shown = flags
    ? ids.map((id) => isShown(flags, id))
    : await Promise.all(
        ids.map(async (id) => {
          const value = await env.FLAGS?.getBooleanValue(
            prefix + id,
            true,
          ).catch(() => true);
          return value ?? true;
        }),
      );
  return Response.json(Object.fromEntries(ids.map((id, i) => [id, shown[i]])), {
    headers: noStore,
  });
}

/** Console: every chapter flag, read from the REST API so the answer is fresh. */
export async function listChapterFlags(
  env: FlagshipEnv,
  options: FlagshipOptions = {},
): Promise<FlagshipResult<ChapterFlags>> {
  if (!hasApiCredentials(env)) {
    return { ok: false, status: 503, error: 'not-configured' };
  }
  const flags = await readFlagsFromApi(env, options.prefix ?? DEFAULT_PREFIX, {
    fresh: true,
  });
  if (!flags) {
    return { ok: false, status: 502, error: 'Flagship API did not answer' };
  }
  return { ok: true, value: flags };
}

/** Console: show or hide one chapter. The flag must already exist (see setup.ts). */
export async function setChapterFlag(
  env: FlagshipEnv,
  id: string,
  shown: boolean,
  options: FlagshipOptions = {},
): Promise<FlagshipResult<true>> {
  if (!CHAPTER_ID_SHAPE.test(id)) {
    return { ok: false, status: 400, error: 'bad-chapter' };
  }
  if (!hasApiCredentials(env)) {
    return { ok: false, status: 503, error: 'not-configured' };
  }
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const { status, body } = await flagshipApi(
    env,
    `/flags/${encodeURIComponent(prefix + id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ default_variation: shown ? 'on' : 'off' }),
    },
  );
  if (status === 404) return { ok: false, status: 404, error: 'missing-flag' };
  if (status !== 200) {
    const message =
      body?.errors
        ?.map((e) => e.message)
        .filter(Boolean)
        .join('; ') || `Flagship API ${status}`;
    return { ok: false, status: 502, error: message };
  }
  isolateFlagCache.delete(cacheKey(env, prefix));
  return { ok: true, value: true };
}
