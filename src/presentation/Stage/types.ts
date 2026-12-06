import type { Dispatch, RefObject, SetStateAction } from 'react';

import type { usePlayback } from '../context/index.js';
import type { CapturedTransition } from '../TransitionSnapshot.js';
import type { DeckDefinition, PresentationActions, SlideId } from '../types.js';

export type Point = { id: SlideId; step: number };

export type View = {
  current: Point;
  previous: Point | null;
  serial: number;
  direction: -1 | 1;
};

export type Size = { width: number; height: number };

export type Runtime = ReturnType<typeof usePlayback>;

export type SetView = Dispatch<SetStateAction<View>>;

export type LiveSlideProps = {
  deck: DeckDefinition;
  point: Point;
  frozen: boolean;
  active: boolean;
  actions: PresentationActions;
};

/* Starts a transition whenever the page or step changes. Owns the refs the stage's layers use. */
export type TransitionRun = {
  transition: DeckDefinition['transition'];
  reduced: boolean;
  serial: number;
  previous: Point | null;
  direction: -1 | 1;
  root: RefObject<HTMLDivElement | null>;
  captured: RefObject<CapturedTransition | null>;
  setView: SetView;
};

export type LayerProps = {
  runtime: Runtime;
  size: Size | null;
  view: View;
  reduced: boolean;
  root: RefObject<HTMLDivElement | null>;
};
