import type {
  DeckDefinition,
  PlaybackRuntime,
  PresentationActions,
  SlideDefinition,
} from '../types.js';

import type { useTimer } from '../useTimer.js';

export type PresenterWindow = { window: Window; container: HTMLDivElement };

export type PlaybackState = PlaybackRuntime['state'];

export type Timer = ReturnType<typeof useTimer>;

export type StepProps = {
  index: number;
  total: number;
  state: PlaybackState;
  finished: boolean;
  actions: PresentationActions;
};

export type GridProps = {
  deck: DeckDefinition;
  slide: SlideDefinition;
  index: number;
  state: PlaybackState;
  next: PlaybackState;
  nextIndex: number;
  nextSlide: SlideDefinition;
  finished: boolean;
};
