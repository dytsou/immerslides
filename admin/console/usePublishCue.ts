import type { Cue } from 'immerslides/presenter';
import { useCallback, useState } from 'react';
import { postCue } from './helpers.js';

/* The latest cue, and a publish that keeps the server and the chapter switches in step. */
export function usePublishCue(api: string) {
  const [cue, setCue] = useState<Cue | null>(null);
  const publish = useCallback(
    (next: Cue) => {
      setCue(next);
      postCue(api, next);
    },
    [api],
  );
  return { cue, publish };
}
