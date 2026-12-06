import type { ConsoleActions } from './types.js';

/* Saves one flag. Returns the message to show when it fails, or null when it is saved. */
export async function postFlag(
  api: string,
  id: string,
  shown: boolean,
): Promise<string | null> {
  const res = await fetch(`${api}/flags/${encodeURIComponent(id)}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shown }),
  });
  if (res.ok) return null;
  const body = (await res.json().catch(() => null)) as {
    error?: string;
  } | null;
  return body?.error === 'missing-flag'
    ? `No flag for ${id}. Create it with flagship's setup first.`
    : (body?.error ?? `HTTP ${res.status}`);
}

/* Turns the chapters on or off, then tells the audience pages what changed. */
export async function setChapters(
  c: ConsoleActions,
  ids: string[],
  shown: boolean,
) {
  c.setBusy((current) => new Set([...current, ...ids]));
  try {
    const done = await Promise.all(
      ids.map(async (id) => {
        const error = await postFlag(c.api, id, shown);
        if (error !== null) c.setMessage(error);
        return error === null ? id : null;
      }),
    );
    const changed = done.filter((id): id is string => id !== null);
    if (changed.length > 0 && c.flags) {
      const next = {
        ...c.flags,
        ...Object.fromEntries(changed.map((id) => [id, shown])),
      };
      c.setFlags(next);
      c.announce(next);
    }
  } catch {
    c.setMessage('Cannot reach the console API');
  } finally {
    c.setBusy(
      (current) => new Set([...current].filter((id) => !ids.includes(id))),
    );
  }
}

/* Turns audience following on or off. Only the owner may. */
export async function setFollowing(c: ConsoleActions, shown: boolean) {
  c.setBusy((current) => new Set([...current, 'follow']));
  try {
    const res = await fetch(`${c.api}/flags/follow`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shown }),
    });
    if (res.ok) c.setFollow(shown);
    else
      c.setMessage(
        res.status === 403
          ? 'Only the owner can turn following on or off.'
          : `HTTP ${res.status}`,
      );
  } catch {
    c.setMessage('Cannot reach the console API');
  } finally {
    c.setBusy(
      (current) => new Set([...current].filter((id) => id !== 'follow')),
    );
  }
}
