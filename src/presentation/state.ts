import { createSlideRoutes, parseSlideHash } from './routing.js';
import type {
  DeckDefinition,
  NavigationAction,
  PlaybackState,
  PlayerCue,
} from './types.js';

export const progressKey = (id: string) => `immerslides:${id}:progress`;
export const initialState = (deck: DeckDefinition): PlaybackState => ({
  schema: 1,
  deckVersion: deck.version ?? 1,
  slideId: deck.slides[0].id,
  step: 0,
  generation: 0,
});

/* The state a controlled player shows: the cue. A slide the deck does not have falls back to the
   first slide. A step outside the slide's steps is brought into range, and a step that is not a
   whole number is taken as the first step. */
export function cueState(deck: DeckDefinition, cue: PlayerCue): PlaybackState {
  const found = deck.slides.find((slide) => slide.id === cue.slideId);
  const slide = found ?? deck.slides[0];
  const step =
    found && Number.isInteger(cue.step)
      ? Math.min(Math.max(cue.step, 0), slide.steps - 1)
      : 0;
  return { ...initialState(deck), slideId: slide.id, step };
}

export function reduce(
  deck: DeckDefinition,
  state: PlaybackState,
  action: NavigationAction,
): PlaybackState {
  const index = deck.slides.findIndex((slide) => slide.id === state.slideId);
  const current = deck.slides[index];
  const go = (target: number, last = false) => {
    const slide = deck.slides[target];
    return slide
      ? { ...state, slideId: slide.id, step: last ? slide.steps - 1 : 0 }
      : state;
  };
  switch (action.type) {
    case 'next':
      return state.step < current.steps - 1
        ? { ...state, step: state.step + 1 }
        : go(index + 1);
    case 'previous':
      return state.step > 0
        ? { ...state, step: state.step - 1 }
        : go(index - 1, true);
    case 'nextSlide':
      return go(index + 1);
    case 'previousSlide':
      return go(index - 1);
    case 'jump':
      return go(deck.slides.findIndex((slide) => slide.id === action.id));
    case 'navigate':
      return { ...state, ...action.target };
    case 'restart':
      return { ...initialState(deck), generation: state.generation + 1 };
  }
}

export function restore(deck: DeckDefinition, value: unknown): PlaybackState {
  if (!value || typeof value !== 'object') return initialState(deck);
  const state = value as PlaybackState;
  const slide = deck.slides.find((slide) => slide.id === state.slideId);
  if (
    state.schema !== 1 ||
    !slide ||
    !Number.isSafeInteger(state.generation) ||
    state.generation < 0
  )
    return initialState(deck);
  if (state.deckVersion !== (deck.version ?? 1))
    return {
      ...initialState(deck),
      slideId: slide.id,
      generation: state.generation,
    };
  if (
    !Number.isInteger(state.step) ||
    state.step < 0 ||
    state.step >= slide.steps
  )
    return initialState(deck);
  return {
    schema: 1,
    deckVersion: state.deckVersion,
    slideId: state.slideId,
    step: state.step,
    generation: state.generation,
  };
}

export function readProgress(
  deck: DeckDefinition,
  fresh: boolean,
): PlaybackState {
  const hash = typeof location === 'undefined' ? '' : location.hash;
  if (hash.startsWith('#/'))
    return {
      ...initialState(deck),
      ...parseSlideHash(createSlideRoutes(deck), hash),
    };
  if (fresh) return initialState(deck);
  try {
    return restore(
      deck,
      JSON.parse(sessionStorage.getItem(progressKey(deck.id)) ?? 'null'),
    );
  } catch {
    return initialState(deck);
  }
}
