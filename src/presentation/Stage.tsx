import {
  type CSSProperties,
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useI18n } from '../i18n/context.js';
import { usePlayback } from './context.js';
import { inertActions } from './inertActions.js';
import {
  type CapturedTransition,
  TransitionSnapshot,
} from './TransitionSnapshot.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideId,
  TransitionDefinition,
} from './types.js';
import { useReducedMotion } from './useReducedMotion.js';

type Point = { id: SlideId; step: number };
type View = {
  current: Point;
  previous: Point | null;
  serial: number;
  direction: -1 | 1;
};
type Size = { width: number; height: number };
type Runtime = ReturnType<typeof usePlayback>;
type SetView = Dispatch<SetStateAction<View>>;

function transitionAnimations(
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

type LiveSlideProps = {
  deck: DeckDefinition;
  point: Point;
  frozen: boolean;
  active: boolean;
  actions: PresentationActions;
};

function LiveSlide(props: LiveSlideProps) {
  const { deck, point, frozen, active, actions } = props;
  const reducedMotion = useReducedMotion();
  const { locale } = useI18n();
  const [entrance, setEntrance] = useState({ step: point.step, frozen });
  if (entrance.frozen && entrance.step !== point.step)
    setEntrance({ step: point.step, frozen: false });
  const slide = deck.slides.find((slide) => slide.id === point.id)!;
  return (
    <deck.RenderSlide
      slide={slide}
      step={point.step}
      mode="playback"
      active={active}
      still={!active || entrance.frozen || reducedMotion}
      reducedMotion={reducedMotion}
      locale={locale}
      actions={actions}
    />
  );
}

/* How far a page is scaled to fit the frame, after the width a deck reserves beside it. */
function stageScale(deck: DeckDefinition, size: Size | null, id: SlideId) {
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

function viewportStyle(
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

/* Tracks the frame's size, so each page can scale to fit it. */
function useStageSize() {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const element = frame.current!;
    const measure = () =>
      setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { frame, size };
}

/* The view for a new page or a new step, or null when nothing changed. */
function nextStageView(view: View, runtime: Runtime): View | null {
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

/* Runs during render, like the state it replaces, so a new page shows at once. */
function useStageView(runtime: Runtime) {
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

/* Hides the outgoing page and drops it from state once its animations finish. */
function settleTransition(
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
function playTransition(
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

/* Starts a transition whenever the page or step changes. Owns the refs the stage's layers use. */
type TransitionRun = {
  transition: DeckDefinition['transition'];
  reduced: boolean;
  serial: number;
  previous: Point | null;
  direction: -1 | 1;
  root: RefObject<HTMLDivElement | null>;
  captured: RefObject<CapturedTransition | null>;
  setView: SetView;
};

/* Plays the change from the previous page or step. Returns the cleanup that cancels it. */
function runStageTransition(run: TransitionRun): () => void {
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

/* Starts a transition whenever the page or step changes. Owns the refs the stage's layers use. */
function useStageTransition(
  deck: DeckDefinition,
  view: View,
  setView: SetView,
  reduced: boolean,
) {
  const root = useRef<HTMLDivElement>(null);
  const captured = useRef<CapturedTransition | null>(null);
  const { serial, previous, direction } = view;
  const step = view.current.step;
  useLayoutEffect(
    () =>
      runStageTransition({
        transition: deck.transition,
        reduced,
        serial,
        previous,
        direction,
        root,
        captured,
        setView,
      }),
    [serial, step, previous, direction, deck.transition, reduced, setView],
  );
  return { root, captured };
}

function OutgoingPage({
  deck,
  size,
  point,
}: {
  deck: DeckDefinition;
  size: Size | null;
  point: Point;
}) {
  return (
    <div className="page-outgoing" aria-hidden inert>
      <div
        className="stage-viewport"
        style={viewportStyle(deck, size, point.id)}
      >
        <LiveSlide
          deck={deck}
          point={point}
          frozen
          active={false}
          actions={inertActions}
        />
      </div>
    </div>
  );
}

function IncomingPage({
  deck,
  size,
  point,
  frozen,
  actions,
}: {
  deck: DeckDefinition;
  size: Size | null;
  point: Point;
  frozen: boolean;
  actions: PresentationActions;
}) {
  return (
    <div className="page-incoming">
      <div
        className="stage-viewport"
        style={viewportStyle(deck, size, point.id)}
      >
        <LiveSlide
          deck={deck}
          point={point}
          frozen={frozen}
          active
          actions={actions}
        />
      </div>
    </div>
  );
}

type LayerProps = {
  runtime: Runtime;
  size: Size | null;
  view: View;
  reduced: boolean;
  root: RefObject<HTMLDivElement | null>;
};

/* The outgoing and incoming pages, inside the element that transitions between them. */
/* The outgoing and incoming pages, inside the element that transitions between them. */
/* The name of the transition that plays now, or 'none' when the page does not move. */
function transitionName(view: View, deck: DeckDefinition, reduced: boolean) {
  return view.previous && deck.transition && !reduced
    ? deck.transition.name
    : 'none';
}

/* The outgoing and incoming pages, inside the element that transitions between them. */
function PageTransition(props: LayerProps) {
  const { runtime, size, view, reduced, root } = props;
  const { deck } = runtime;
  return (
    <div
      className="page-transition"
      ref={root}
      data-transition={transitionName(view, deck, reduced)}
    >
      {view.previous && (
        <OutgoingPage
          key={`out-${view.serial}`}
          deck={deck}
          size={size}
          point={view.previous}
        />
      )}
      <IncomingPage
        key={view.current.id}
        deck={deck}
        size={size}
        point={view.current}
        frozen={view.serial > 0 && Boolean(deck.freezeEntranceOnNavigation)}
        actions={runtime.actions}
      />
    </div>
  );
}

function StageLayers({
  captured,
  ...layer
}: LayerProps & {
  captured: RefObject<CapturedTransition | null>;
}) {
  const { deck } = layer.runtime;
  return (
    <TransitionSnapshot
      serial={layer.view.serial}
      root={layer.root}
      capture={
        !layer.reduced && deck.transition ? deck.transition.capture : undefined
      }
      onCapture={(snapshot) => {
        captured.current = snapshot;
      }}
    >
      <PageTransition {...layer} />
    </TransitionSnapshot>
  );
}

export function PresentationStage() {
  const runtime = usePlayback();
  const { deck, state } = runtime;
  const reduced = useReducedMotion();
  const { frame, size } = useStageSize();
  const [view, setView] = useStageView(runtime);
  const { root, captured } = useStageTransition(deck, view, setView, reduced);
  return (
    <div className="frame projection-frame" ref={frame}>
      <StageLayers
        runtime={runtime}
        size={size}
        view={view}
        reduced={reduced}
        root={root}
        captured={captured}
      />
      {size && deck.Overlay && (
        <deck.Overlay
          {...runtime}
          viewport={size}
          scale={stageScale(deck, size, state.slideId)}
        />
      )}
    </div>
  );
}
