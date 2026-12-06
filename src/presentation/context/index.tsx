import { Context } from './helpers.js';
import type { ProviderProps } from './types.js';
import { usePlaybackRuntime } from './usePlaybackRuntime.js';

export function PlaybackProvider(props: ProviderProps) {
  const { deck, fresh, cue, children } = props;
  const runtime = usePlaybackRuntime(deck, fresh, cue);
  return <Context.Provider value={runtime}>{children}</Context.Provider>;
}

export { usePlayback } from './usePlayback.js';
