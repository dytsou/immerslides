import type { DeckDefinition, SlideId } from '../presentation/types.js';

/* The audience page and the presenter console run in separate windows of one browser and talk
   over a BroadcastChannel. Both sides must use the same channel name. Nothing here is required:
   a deck works without a console. */

export type Cue = { slideId: SlideId; step: number };

export type PresenterMessage =
  /** audience → console: where the audience is now. */
  | { type: 'state'; cue: Cue }
  /** console → audience: go here. */
  | { type: 'go'; cue: Cue }
  /** console → audience: report your state. */
  | { type: 'hello' };

const inert = { post: () => {}, close: () => {} };

export function openPresenterChannel(
  name: string,
  onMessage: (message: PresenterMessage) => void,
) {
  // Some environments (old browsers, server rendering) have no BroadcastChannel.
  if (typeof BroadcastChannel === 'undefined') return inert;
  const channel = new BroadcastChannel(name);
  channel.onmessage = (event: MessageEvent<PresenterMessage>) =>
    onMessage(event.data);
  return {
    post: (message: PresenterMessage) => channel.postMessage(message),
    close: () => channel.close(),
  };
}

export const sameCue = (a: Cue, b: Cue) =>
  a.slideId === b.slideId && a.step === b.step;

/** The cue one click away, in either direction. It stays put at the first and last step. */
export function stepCue(
  deck: DeckDefinition,
  cue: Cue,
  direction: 1 | -1,
): Cue {
  const slides = deck.slides;
  const index = slides.findIndex((slide) => slide.id === cue.slideId);
  if (index < 0) return cue;
  const slide = slides[index];
  if (direction === 1) {
    if (cue.step < slide.steps - 1) return { ...cue, step: cue.step + 1 };
    const next = slides[index + 1];
    return next ? { slideId: next.id, step: 0 } : cue;
  }
  if (cue.step > 0) return { ...cue, step: cue.step - 1 };
  const previous = slides[index - 1];
  return previous ? { slideId: previous.id, step: previous.steps - 1 } : cue;
}
