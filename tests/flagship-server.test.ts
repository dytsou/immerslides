import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  chapterFlagsResponse,
  type FlagshipEnv,
  listChapterFlags,
  setChapterFlag,
} from '../flagship/server.js';

const configured: FlagshipEnv = {
  CF_ACCOUNT_ID: 'acct',
  FLAGSHIP_APP_ID: `app-${Math.random()}`,
  CF_API_TOKEN: 'token',
};

const flagList = {
  result: [
    {
      key: 'chapter-intro',
      default_variation: 'on',
      variations: { on: true, off: false },
    },
    {
      key: 'chapter-concepts',
      default_variation: 'off',
      variations: { on: true, off: false },
    },
    {
      key: 'other-flag',
      default_variation: 'on',
      variations: { on: true, off: false },
    },
  ],
};

afterEach(() => vi.unstubAllGlobals());

const stubFetch = (handler: (url: string, init?: RequestInit) => Response) => {
  const spy = vi.fn((input: string | URL | Request, init?: RequestInit) =>
    Promise.resolve(handler(String(input), init)),
  );
  vi.stubGlobal('fetch', spy);
  return spy;
};

describe('chapterFlagsResponse', () => {
  it('answers each requested chapter from the REST API, and shows unknown chapters', async () => {
    stubFetch(() => Response.json(flagList));
    const res = await chapterFlagsResponse(
      new Request(
        'https://example.test/api/chapters?ids=intro,concepts,missing',
      ),
      configured,
    );
    expect(await res.json()).toEqual({
      intro: true,
      concepts: false,
      missing: true,
    });
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('falls back to the binding when the API is not configured', async () => {
    const binding = {
      getBooleanValue: vi.fn(async (key: string) => key !== 'chapter-concepts'),
    };
    const res = await chapterFlagsResponse(
      new Request('https://example.test/api/chapters?ids=intro,concepts'),
      { FLAGS: binding },
    );
    expect(await res.json()).toEqual({ intro: true, concepts: false });
  });

  it('ignores ids that are not chapter IDs', async () => {
    stubFetch(() => Response.json(flagList));
    const res = await chapterFlagsResponse(
      new Request('https://example.test/api/chapters?ids=intro,../secrets,Bad'),
      configured,
    );
    expect(await res.json()).toEqual({ intro: true });
  });
});

describe('listChapterFlags', () => {
  it('reports not-configured without the API token', async () => {
    expect(await listChapterFlags({})).toEqual({
      ok: false,
      status: 503,
      error: 'not-configured',
    });
  });

  it('lists only the chapter flags, without the prefix', async () => {
    stubFetch(() => Response.json(flagList));
    const result = await listChapterFlags({
      ...configured,
      FLAGSHIP_APP_ID: `app-${Math.random()}`,
    });
    expect(result).toEqual({
      ok: true,
      value: { intro: true, concepts: false },
    });
  });
});

describe('setChapterFlag', () => {
  it('patches the flag default variation to on or off', async () => {
    const spy = stubFetch(() => Response.json({ result: {} }));
    const result = await setChapterFlag(configured, 'concepts', true);
    expect(result).toEqual({ ok: true, value: true });
    const [url, init] = spy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/flags/chapter-concepts');
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(String(init.body))).toEqual({ default_variation: 'on' });
  });

  it('rejects a chapter ID that is not valid', async () => {
    expect(await setChapterFlag(configured, '../x', true)).toEqual({
      ok: false,
      status: 400,
      error: 'bad-chapter',
    });
  });

  it('reports a missing flag as 404', async () => {
    stubFetch(() => new Response('{}', { status: 404 }));
    expect(await setChapterFlag(configured, 'intro', false)).toEqual({
      ok: false,
      status: 404,
      error: 'missing-flag',
    });
  });
});

describe('the audience read without Flagship credentials', () => {
  it('never calls the REST API, and answers from the binding', async () => {
    const spy = stubFetch(() => Response.json(flagList));
    const binding = {
      getBooleanValue: async (key: string) => key !== 'chapter-concepts',
    };
    const res = await chapterFlagsResponse(
      new Request('https://example.test/api/chapters?ids=intro,concepts'),
      { FLAGS: binding },
    );
    expect(await res.json()).toEqual({ intro: true, concepts: false });
    expect(spy).not.toHaveBeenCalled();
  });

  it('asks the API once for a failed read within the cache time, not on every poll', async () => {
    const spy = stubFetch(() => new Response('{}', { status: 500 }));
    const env = {
      ...configured,
      FLAGSHIP_APP_ID: `app-${Math.random()}`,
      FLAGS: { getBooleanValue: async () => false },
    };
    const first = await chapterFlagsResponse(
      new Request('https://example.test/api/chapters?ids=intro'),
      env,
    );
    const second = await chapterFlagsResponse(
      new Request('https://example.test/api/chapters?ids=intro'),
      env,
    );
    expect(await first.json()).toEqual({ intro: false });
    expect(await second.json()).toEqual({ intro: false });
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
