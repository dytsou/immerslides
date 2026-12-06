import type { ReactNode } from 'react';
import type { DeckDefinition, PlaybackRuntime, PlayerCue } from '../types.js';

export type PlaybackState = PlaybackRuntime['state'];

export type NavigationState = {
  initialized: boolean;
  target: Pick<PlaybackState, 'slideId' | 'step'> | null;
};

export type ProviderProps = Readonly<{
  deck: DeckDefinition;
  fresh: boolean;
  cue?: PlayerCue;
  children: ReactNode;
}>;
