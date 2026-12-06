import { useContext } from 'react';
import type { PlaybackRuntime } from '../types.js';

import { Context } from './helpers.js';

export function usePlayback(): PlaybackRuntime {
  const runtime = useContext(Context);
  if (!runtime)
    throw new Error('usePlayback must be called inside PlaybackProvider.');
  return runtime;
}
