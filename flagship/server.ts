import type { ChapterFlags } from './chapters.js';

/* ───────── Chapter switches on Cloudflare Flagship (server) ─────────
   One boolean flag per chapter, named `<prefix><chapter id>`, with variations on and off and no
   rules. Switching a chapter patches the flag's default variation.

   The audience reads the flags through the Flagship binding (`FLAGS`), and falls back to the
   REST API's cached answer when the API is configured. The console reads and writes through the
   REST API, so it shows the value it just saved. A flag that is missing, or that cannot be
   evaluated, counts as shown: the deck keeps working when Flagship does not answer.

   Framework-free: plain Request in, Response out. The app decides the routes. */

export type FlagshipBinding = {
  getBooleanValue(key: string, defaultValue: boolean): Promise<boolean>;
};

export type FlagshipEnv = {
  /** The Flagship binding. Read path when the REST API is not configured. */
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
/* The audience polls every few seconds. Keeping the REST answer this long per isolate holds API
   calls to about one per isolate every CONFIG_TTL_MS, well under the API rate limit. */
const CONFIG_TTL_MS = 2000;
/* Chapter IDs from the page are checked only for shape; the flags themselves say what exists. */
const CHAPTER_ID = /^[a-z][a-z0-9-]{0,40}$/;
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

const memo = new Map<string, { at: number; flags: ChapterFlags }>();

const configured = (env: FlagshipEnv) =>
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

/** Chapter ID → shown, from the REST API. Null when the API does not answer. */
async function readConfig(
  env: FlagshipEnv,
  prefix: string,
  { fresh }: { fresh: boolean },
): Promise<ChapterFlags | null> {
  const key = `${env.FLAGSHIP_APP_ID}:${prefix}`;
  const cached = memo.get(key);
  if (!fresh && cached && Date.now() - cached.at < CONFIG_TTL_MS) {
    return cached.flags;
  }
  const { status, body } = await flagshipApi(env, '/flags?limit=200');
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
  memo.set(key, { at: Date.now(), flags });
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
    .filter((id) => CHAPTER_ID.test(id))
    .slice(0, 32);
  const config = await readConfig(env, prefix, { fresh: false }).catch(
    () => null,
  );
  const shown = config
    ? ids.map((id) => config[id] ?? true)
    : await Promise.all(
        ids.map(
          async (id) =>
            (await env.FLAGS?.getBooleanValue(prefix + id, true).catch(
              () => true,
            )) ?? true,
        ),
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
  if (!configured(env)) {
    return { ok: false, status: 503, error: 'not-configured' };
  }
  const flags = await readConfig(env, options.prefix ?? DEFAULT_PREFIX, {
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
  if (!CHAPTER_ID.test(id)) {
    return { ok: false, status: 400, error: 'bad-chapter' };
  }
  if (!configured(env)) {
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
  /* This isolate answers the new value at once; others within CONFIG_TTL_MS. */
  memo.delete(`${env.FLAGSHIP_APP_ID}:${prefix}`);
  return { ok: true, value: true };
}
