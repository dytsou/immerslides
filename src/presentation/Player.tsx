import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { I18nProvider, useI18n } from '../i18n/context.js';
import type { Locale } from '../i18n/messages.js';
import { PlaybackProvider, usePlayback } from './context.js';
import { getNavigationAction } from './keyboard.js';
import { Modal } from './Modal.js';
import { PlayerHelp } from './PlayerHelp.js';
import { PlayerToolbar } from './PlayerToolbar.js';
import { usePresenter } from './Presenter.js';
import { SlideNavigator } from './SlideNavigator.js';
import { PresentationStage } from './Stage.js';
import type {
  DeckDefinition,
  NavigatorFilter,
  NavigatorView,
  PlayerCue,
  PresentationActions,
  SlideId,
} from './types.js';

function readRailHidden(key: string) {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

/* The navigator view the viewer chose last, kept in this browser. */
function readNavigatorView(): NavigatorView {
  try {
    return localStorage.getItem('immerslides:navigator:view') === 'thumbnails'
      ? 'thumbnails'
      : 'outline';
  } catch {
    return 'outline';
  }
}

type PlayerProps = Readonly<{
  deck: DeckDefinition;
  fresh?: boolean;
  /** Shows this slide and step, and nothing else: the player does not move by itself, and does not
   *  read or write the URL or the saved progress. Give it a new cue to move it. Leave it out for a
   *  player that the viewer moves. */
  cue?: PlayerCue;
  homeHref?: string;
  /** Interface language. Defaults to the nearest provider, then `zh-Hant`. */
  locale?: Locale;
}>;

export function Player(props: PlayerProps) {
  const { deck, fresh = false, cue, homeHref, locale } = props;
  const Provider = deck.Provider;
  return (
    <I18nProvider locale={locale}>
      <PlaybackProvider key={deck.id} deck={deck} fresh={fresh} cue={cue}>
        {Provider ? (
          <Provider fresh={fresh}>
            <PlayerView homeHref={homeHref} />
          </Provider>
        ) : (
          <PlayerView homeHref={homeHref} />
        )}
      </PlaybackProvider>
    </I18nProvider>
  );
}

type Runtime = ReturnType<typeof usePlayback>;
type Translate = ReturnType<typeof useI18n>['t'];

/* Keeps a ref that always holds the newest value, updated after each commit. */
function useLatest<T>(value: T): { current: T } {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

function useNavigatorView() {
  const [menuView, setMenuView] = useState<NavigatorView>(readNavigatorView);
  useEffect(() => {
    try {
      localStorage.setItem('immerslides:navigator:view', menuView);
    } catch {}
  }, [menuView]);
  return [menuView, setMenuView] as const;
}

function useDialogs() {
  const [menu, setMenu] = useState(false);
  const [menuFilter, setMenuFilter] = useState<NavigatorFilter>('all');
  const [menuView, setMenuView] = useNavigatorView();
  const [help, setHelp] = useState(false);
  const openNavigator = useCallback((filter?: NavigatorFilter) => {
    if (filter !== undefined) setMenuFilter(filter);
    setMenu(true);
  }, []);
  const closeMenu = useCallback(() => setMenu(false), []);
  const closeHelp = useCallback(() => setHelp(false), []);
  return {
    menu,
    menuFilter,
    setMenuFilter,
    menuView,
    setMenuView,
    help,
    setHelp,
    openNavigator,
    closeMenu,
    closeHelp,
  };
}

function useRail(deck: DeckDefinition) {
  const railToggle = Boolean(deck.chapterRail?.toggle);
  const railKey = deck.chapterRail?.storageKey ?? 'immerslides-rail-hidden';
  const [railHidden, setRailHidden] = useState(() => readRailHidden(railKey));
  useEffect(() => {
    if (!railToggle) return;
    const root = document.documentElement;
    if (railHidden) root.dataset.rail = 'hidden';
    else delete root.dataset.rail;
    try {
      localStorage.setItem(railKey, railHidden ? '1' : '0');
    } catch {
      /* storage unavailable: keep the choice for this page only */
    }
    return () => {
      delete root.dataset.rail;
    };
  }, [railHidden, railKey, railToggle]);
  return {
    railToggle,
    railHidden,
    toggleRail: () => setRailHidden((hidden) => !hidden),
  };
}

/* The toolbar appears on activity and hides after three idle seconds. */
function useChrome() {
  const [tools, setTools] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealTools = useCallback(() => {
    setTools(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setTools(false), 3000);
  }, []);
  useEffect(() => {
    const changed = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', changed);
    revealTools();
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [revealTools]);
  return { tools, fullscreen, revealTools };
}

/* Shared state of the player: dialogs, feedback, the rail, presenter, and the chrome. */
function usePlayerState(runtime: Runtime) {
  const { deck, slide } = runtime;
  const dialogs = useDialogs();
  const [feedback, setFeedback] = useState('');
  const presenterEnabled = deck.presenter !== false;
  const rail = useRail(deck);
  const presenter = usePresenter(setFeedback);
  const [ready, setReady] = useState(false);
  const chrome = useChrome();
  useEffect(() => {
    setReady(true);
    document.title = `${slide.title} · ${deck.title} · immerslides`;
  }, [deck.title, slide.title]);
  return {
    dialogs,
    feedback,
    setFeedback,
    presenterEnabled,
    rail,
    presenter,
    ready,
    chrome,
  };
}

function useFullscreenToggle(
  player: RefObject<HTMLDivElement | null>,
  t: Translate,
  setFeedback: (message: string) => void,
) {
  return useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await player.current!.requestFullscreen();
    } catch {
      setFeedback(t('feedback.fullscreen'));
    }
  }, [player, setFeedback, t]);
}

type PlayerKeys = {
  actions: PresentationActions;
  open: boolean;
  presenterEnabled: boolean;
  openPresenter: () => void;
  openNavigator: (filter?: NavigatorFilter) => void;
  toggleFullscreen: () => Promise<void>;
  setHelp: (open: boolean) => void;
  pageInput: RefObject<HTMLInputElement | null>;
  menuButton: RefObject<HTMLButtonElement | null>;
  helpButton: RefObject<HTMLButtonElement | null>;
};

/* Keys the player leaves alone: Escape, modifier shortcuts, an open dialog, and typing in a field. */
function isIgnoredKey(event: KeyboardEvent, open: boolean) {
  if (event.key === 'Escape') return true;
  if (
    open ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.repeat ||
    event.defaultPrevented
  )
    return true;
  const target = event.target as HTMLElement;
  return Boolean(
    target.closest(
      'input,textarea,select,[contenteditable]:not([contenteditable="false"])',
    ) ||
      (event.key === ' ' && target.closest('button,a')),
  );
}

/* The letter shortcuts: F, P, O, and ?. */
function runShortcut(event: KeyboardEvent, keys: PlayerKeys) {
  const key = event.key.toLowerCase();
  if (key === 'f') {
    event.preventDefault();
    void keys.toggleFullscreen();
  }
  if (key === 'p' && keys.presenterEnabled) {
    event.preventDefault();
    keys.openPresenter();
  }
  if (key === 'o') {
    event.preventDefault();
    keys.menuButton.current?.focus();
    keys.openNavigator();
  }
  if (event.key === '?') {
    event.preventDefault();
    keys.helpButton.current?.focus();
    keys.setHelp(true);
  }
}

function handleKey(event: KeyboardEvent, keys: PlayerKeys) {
  if (isIgnoredKey(event, keys.open)) return;
  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    keys.pageInput.current!.focus();
    keys.pageInput.current!.value = event.key;
    return;
  }
  const action = getNavigationAction(event.key, keys.actions);
  if (action) {
    event.preventDefault();
    action();
  }
  runShortcut(event, keys);
}

/* The listener is attached once and reads the newest keys each time a key is pressed. */
function usePlayerKeys(keys: PlayerKeys) {
  const latest = useLatest(keys);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => handleKey(event, latest.current);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [latest]);
}

function usePlayerShell(runtime: Runtime) {
  const player = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const state = usePlayerState(runtime);
  const menuButton = useRef<HTMLButtonElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);
  const pageInput = useRef<HTMLInputElement>(null);
  const toggleFullscreen = useFullscreenToggle(player, t, state.setFeedback);
  usePlayerKeys({
    actions: runtime.actions,
    open: state.dialogs.menu || state.dialogs.help,
    presenterEnabled: state.presenterEnabled,
    openPresenter: state.presenter.open,
    openNavigator: state.dialogs.openNavigator,
    toggleFullscreen,
    setHelp: state.dialogs.setHelp,
    pageInput,
    menuButton,
    helpButton,
  });
  return {
    ...state,
    player,
    menuButton,
    helpButton,
    pageInput,
    toggleFullscreen,
  };
}

type PlayerShell = ReturnType<typeof usePlayerShell>;

function PlayerFeedback({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="player-feedback"
      aria-label={t('feedback.dismiss')}
      onClick={onDismiss}
    >
      <output>{message}</output>
    </button>
  );
}

function PlayerToolbarSlot({
  runtime,
  homeHref,
  shell,
}: {
  runtime: Runtime;
  homeHref?: string;
  shell: PlayerShell;
}) {
  return (
    <PlayerToolbar
      runtime={runtime}
      homeHref={homeHref}
      visible={shell.chrome.tools || shell.dialogs.menu || shell.dialogs.help}
      fullscreen={shell.chrome.fullscreen}
      menuButton={shell.menuButton}
      helpButton={shell.helpButton}
      pageInput={shell.pageInput}
      onFocus={shell.chrome.revealTools}
      onOpenNavigator={shell.dialogs.openNavigator}
      onOpenHelp={() => shell.dialogs.setHelp(true)}
      onToggleFullscreen={() => void shell.toggleFullscreen()}
      onOpenPresenter={
        shell.presenterEnabled ? shell.presenter.open : undefined
      }
      railHidden={shell.rail.railHidden}
      onToggleRail={shell.rail.railToggle ? shell.rail.toggleRail : undefined}
    />
  );
}

type Dialogs = ReturnType<typeof useDialogs>;

type NavigatorDialogProps = {
  deck: DeckDefinition;
  slideId: SlideId;
  actions: PresentationActions;
  dialogs: Dialogs;
};

function NavigatorDialog(props: NavigatorDialogProps) {
  const { deck, slideId, actions, dialogs } = props;
  const { t } = useI18n();
  const Navigator = deck.Navigator ?? SlideNavigator;
  return (
    <Modal
      title={t('navigator.title')}
      className="slide-navigator-modal"
      onClose={dialogs.closeMenu}
    >
      <Navigator
        deck={deck}
        selectedId={slideId}
        view={dialogs.menuView}
        onViewChange={dialogs.setMenuView}
        filter={dialogs.menuFilter}
        onFilterChange={dialogs.setMenuFilter}
        onSelect={(id) => {
          actions.jump(id);
          dialogs.closeMenu();
        }}
      />
    </Modal>
  );
}

function HelpDialog({
  deck,
  actions,
  dialogs,
}: {
  deck: DeckDefinition;
  actions: PresentationActions;
  dialogs: Dialogs;
}) {
  const { t } = useI18n();
  return (
    <Modal title={t('help.title')} onClose={dialogs.closeHelp}>
      <PlayerHelp
        deck={deck}
        onRestart={() => {
          actions.restart();
          dialogs.closeHelp();
        }}
      />
    </Modal>
  );
}

/* The navigator and help dialogs, each shown only while it is open. */
function PlayerDialogs({
  runtime,
  dialogs,
}: {
  runtime: Runtime;
  dialogs: Dialogs;
}) {
  const { deck, slide, actions } = runtime;
  return (
    <>
      {dialogs.menu && (
        <NavigatorDialog
          deck={deck}
          slideId={slide.id}
          actions={actions}
          dialogs={dialogs}
        />
      )}
      {dialogs.help && (
        <HelpDialog deck={deck} actions={actions} dialogs={dialogs} />
      )}
    </>
  );
}

type SurfaceProps = { runtime: Runtime; homeHref?: string; shell: PlayerShell };

function PlayerSurface(props: SurfaceProps) {
  const { runtime, homeHref, shell } = props;
  return (
    <div
      ref={shell.player}
      className="presentation-player projection-app"
      data-ready={shell.ready}
      onPointerMove={shell.chrome.revealTools}
      onPointerDown={shell.chrome.revealTools}
    >
      <PresentationStage />
      <PlayerToolbarSlot runtime={runtime} homeHref={homeHref} shell={shell} />
      {shell.feedback && (
        <PlayerFeedback
          message={shell.feedback}
          onDismiss={() => shell.setFeedback('')}
        />
      )}
      <PlayerDialogs runtime={runtime} dialogs={shell.dialogs} />
    </div>
  );
}

function PlayerView({ homeHref }: Readonly<{ homeHref?: string }>) {
  const runtime = usePlayback();
  const shell = usePlayerShell(runtime);
  return (
    <div className="immerslides-player" data-deck={runtime.deck.id}>
      <PlayerSurface runtime={runtime} homeHref={homeHref} shell={shell} />
      {shell.presenter.view}
    </div>
  );
}
