import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { useI18n } from '../i18n/context.js';
import { localizeDeck } from '../i18n/deck.js';
import { createSlideRoutes, parseSlideHash, slideHref } from './routing.js';
import {
  cueState,
  initialState,
  progressKey,
  readProgress,
  reduce,
} from './state.js';
import type {
  DeckDefinition,
  NavigationAction,
  PlaybackRuntime,
  PlayerCue,
} from './types.js';

const Context = createContext<PlaybackRuntime | null>(null);

/* Two kinds of player. Uncontrolled (no cue): the player owns its position, which it takes from the
   URL and the saved progress, moves with its actions, and writes back to the URL. Controlled (a cue):
   the position is the cue, and the player does none of that. Its actions do nothing, it does not
   read or write the URL, and it does not save progress, so the viewer's own progress is kept. */
export function PlaybackProvider({
  deck,
  fresh,
  cue,
  children,
}: Readonly<{
  deck: DeckDefinition;
  fresh: boolean;
  cue?: PlayerCue;
  children: ReactNode;
}>) {
  const routes = useMemo(() => createSlideRoutes(deck), [deck]);
  const { locale } = useI18n();
  const localized = useMemo(() => localizeDeck(deck, locale), [deck, locale]);
  const navigation = useRef<{
    initialized: boolean;
    target: Pick<PlaybackRuntime['state'], 'slideId' | 'step'> | null;
  }>({ initialized: false, target: null });
  const controlled = cue !== undefined;
  const cueSlideId = cue?.slideId;
  const cueStep = cue?.step;
  const [own, dispatch] = useReducer(
    (state: PlaybackRuntime['state'], action: NavigationAction) =>
      reduce(deck, state, action),
    null,
    () => (controlled ? initialState(deck) : readProgress(deck, fresh)),
  );
  const state = useMemo(
    () =>
      cueSlideId === undefined || cueStep === undefined
        ? own
        : cueState(deck, { slideId: cueSlideId, step: cueStep }),
    [own, deck, cueSlideId, cueStep],
  );
  /* Leaving controlled mode resumes from the cue's position, so the player does not jump back to
     wherever its own state was before the cue. Entering it needs nothing: the cue takes over. */
  const shown = useRef(state);
  const wasControlled = useRef(controlled);
  useEffect(() => {
    if (controlled) {
      shown.current = state;
    } else if (wasControlled.current) {
      dispatch({
        type: 'navigate',
        target: { slideId: shown.current.slideId, step: shown.current.step },
      });
    }
    wasControlled.current = controlled;
  }, [controlled, state]);
  const act = useCallback(
    (action: NavigationAction) => {
      if (!controlled) dispatch(action);
    },
    [controlled],
  );
  useEffect(() => {
    if (controlled) return;
    try {
      sessionStorage.setItem(progressKey(deck.id), JSON.stringify(state));
    } catch {}
  }, [controlled, deck.id, state, fresh]);
  useEffect(() => {
    if (controlled) return;
    const navigate = () => {
      const target = parseSlideHash(routes, window.location.hash) ?? {
        slideId: deck.slides[0].id,
        step: 0,
      };
      navigation.current.target = target;
      dispatch({ type: 'navigate', target });
    };
    window.addEventListener('popstate', navigate);
    window.addEventListener('hashchange', navigate);
    return () => {
      window.removeEventListener('popstate', navigate);
      window.removeEventListener('hashchange', navigate);
    };
  }, [controlled, deck, routes]);
  useEffect(() => {
    if (controlled) return;
    const href = slideHref(routes, state.slideId, state.step);
    const { initialized, target } = navigation.current;
    const fromUrl =
      target?.slideId === state.slideId && target.step === state.step;
    if (window.location.hash !== href) {
      const url = new URL(window.location.href);
      url.hash = href;
      window.history[!initialized || fromUrl ? 'replaceState' : 'pushState'](
        window.history.state,
        '',
        url,
      );
    }
    navigation.current = { initialized: true, target: null };
  }, [controlled, routes, state]);
  const actions = useMemo(
    () => ({
      next: () => act({ type: 'next' }),
      previous: () => act({ type: 'previous' }),
      nextSlide: () => act({ type: 'nextSlide' }),
      previousSlide: () => act({ type: 'previousSlide' }),
      jump: (id: string | number) => act({ type: 'jump', id }),
      restart: () => act({ type: 'restart' }),
    }),
    [act],
  );
  const index = deck.slides.findIndex((slide) => slide.id === state.slideId);
  const runtime = useMemo(
    () => ({
      deck: localized,
      state,
      slide: localized.slides[index],
      index,
      actions,
    }),
    [localized, state, index, actions],
  );
  return <Context.Provider value={runtime}>{children}</Context.Provider>;
}

export function usePlayback(): PlaybackRuntime {
  const runtime = useContext(Context);
  if (!runtime)
    throw new Error('usePlayback must be called inside PlaybackProvider.');
  return runtime;
}
