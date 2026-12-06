import type { Cue } from 'immerslides/presenter';

/* Saves the cue on the server, so the audience pages can follow it. A failed save is ignored. */
export function postCue(api: string, next: Cue) {
  void fetch(`${api}/flags/cue`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slideId: next.slideId, step: next.step }),
  }).catch(() => {});
}
