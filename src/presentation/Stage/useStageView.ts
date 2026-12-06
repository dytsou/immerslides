import { useState } from 'react';
import { nextStageView } from './helpers.js';
import type { Runtime, View } from './types.js';

/* Runs during render, like the state it replaces, so a new page shows at once. */
export function useStageView(runtime: Runtime) {
  const { state } = runtime;
  const [view, setView] = useState<View>({
    current: { id: state.slideId, step: state.step },
    previous: null,
    serial: 0,
    direction: 1,
  });
  const next = nextStageView(view, runtime);
  if (next) setView(next);
  return [view, setView] as const;
}
