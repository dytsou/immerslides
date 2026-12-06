import type { CSSProperties } from 'react';
import type {
  DeckDefinition,
  SlideId,
  TransitionDefinition,
} from '../types.js';
import type {
  Point,
  Runtime,
  SetView,
  Size,
  TransitionRun,
  View,
} from './types.js';

export function transitionAnimations(
  transition: TransitionDefinition | false | undefined,
  previous: Point | null,
  direction: -1 | 1,
  incoming: HTMLElement,
  outgoing: HTMLElement | null,
  snapshot: unknown,
): Animation | Animation[] {
  if (!transition) return [];
  if (previous && outgoing)
    return transition.animate({ incoming, outgoing, snapshot }, direction);
  if (snapshot !== undefined && transition.animateStep)
    return transition.animateStep({ current: incoming, snapshot });
  return [];
}

/* How far a page is scaled to fit the frame, after the width a deck reserves beside it. */
export function stageScale(
  deck: DeckDefinition,
  size: Size | null,
  id: SlideId,
) {
  if (!size) return 1;
  const slide = deck.slides.find((slide) => slide.id === id)!;
  return Math.max(
    0,
    Math.min(
      (size.width - (deck.reserveWidth?.(slide, size) ?? 0)) / deck.size.width,
      size.height / deck.size.height,
    ),
  );
}

export function viewportStyle(
  deck: DeckDefinition,
  size: Size | null,
  id: SlideId,
): CSSProperties {
  return {
    width: deck.size.width,
    height: deck.size.height,
    transform: `translate(-50%, -50%) scale(${stageScale(deck, size, id)})`,
    visibility: size ? 'visible' : 'hidden',
  };
}

/* The view for a new page or a new step, or null when nothing changed. */
export function nextStageView(view: View, runtime: Runtime): View | null {
  const { deck, state, index } = runtime;
  if (view.current.id !== state.slideId) {
    const previousIndex = deck.slides.findIndex(
      (slide) => slide.id === view.current.id,
    );
    return {
      current: { id: state.slideId, step: state.step },
      previous: view.current,
      serial: view.serial + 1,
      direction: index >= previousIndex ? 1 : -1,
    };
  }
  if (view.current.step !== state.step) {
    const captureStep = deck.transition
      ? Boolean(deck.transition.animateStep)
      : false;
    return {
      ...view,
      serial: view.serial + (captureStep ? 1 : 0),
      current: { id: state.slideId, step: state.step },
      previous: null,
    };
  }
  return null;
}

/* Hides the outgoing page and drops it from state once its animations finish. */
export function settleTransition(
  outgoing: HTMLElement | null,
  animations: Animation[],
  serial: number,
  setView: SetView,
) {
  // Opacity, unlike visibility, cannot be re-enabled by descendants (the
  // viewport and slide content may set `visibility: visible`). Canceling
  // drops the fill, so the outgoing layer must stay invisible until React
  // removes it in a later task, or the old page flashes for one frame.
  if (outgoing) outgoing.style.opacity = '0';
  animations.forEach((animation) => {
    animation.cancel();
  });
  setView((current) =>
    current.serial === serial && current.previous
      ? { ...current, previous: null }
      : current,
  );
}

/* Plays the animations, then settles the outgoing page. Returns the cleanup that cancels them. */
export function playTransition(
  animations: Animation[],
  outgoing: HTMLElement | null,
  serial: number,
  setView: SetView,
) {
  let alive = true;
  const finish = () => {
    if (alive) settleTransition(outgoing, animations, serial, setView);
  };
  if (animations.length)
    void Promise.all(animations.map((animation) => animation.finished))
      .then(finish)
      .catch(() => {});
  else finish();
  return () => {
    alive = false;
    animations.forEach((animation) => {
      animation.cancel();
    });
  };
}

/* Plays the change from the previous page or step. Returns the cleanup that cancels it. */
export function runStageTransition(run: TransitionRun): () => void {
  const { transition, reduced, serial, previous, direction, root, captured } =
    run;
  const outgoing = root.current!.querySelector<HTMLElement>('.page-outgoing');
  const incoming = root.current!.querySelector<HTMLElement>('.page-incoming')!;
  const snapshot =
    captured.current?.serial === serial ? captured.current.value : undefined;
  captured.current = null;
  const result = reduced
    ? []
    : transitionAnimations(
        transition,
        previous,
        direction,
        incoming,
        outgoing,
        snapshot,
      );
  return playTransition(
    Array.isArray(result) ? result : [result],
    outgoing,
    serial,
    run.setView,
  );
}

/* The outgoing and incoming pages, inside the element that transitions between them. */
/* The outgoing and incoming pages, inside the element that transitions between them. */
/* The name of the transition that plays now, or 'none' when the page does not move. */
export function transitionName(
  view: View,
  deck: DeckDefinition,
  reduced: boolean,
) {
  return view.previous && deck.transition && !reduced
    ? deck.transition.name
    : 'none';
}
