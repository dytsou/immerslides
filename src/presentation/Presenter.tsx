import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n/context.js';
import { usePlayback } from './context.js';
import { getNavigationAction } from './keyboard.js';
import { CurrentPanel, NextPanel, NotesPanel } from './PresenterPanels.js';
import { reduce } from './state.js';
import type {
  DeckDefinition,
  PlaybackRuntime,
  PresentationActions,
  SlideDefinition,
} from './types.js';
import { useTimer } from './useTimer.js';

type PresenterWindow = { window: Window; container: HTMLDivElement };
type PlaybackState = PlaybackRuntime['state'];
type Timer = ReturnType<typeof useTimer>;

/* Copies the page's styles into the presenter window and returns the element the console renders into. */
function createPresenterWindow(popup: Window, title: string, lang: string) {
  const doc = popup.document;
  doc.title = title;
  doc.documentElement.lang = lang;
  const base = doc.createElement('base');
  base.href = document.baseURI;
  doc.head.append(base);
  for (const source of document.querySelectorAll(
    'style, link[rel="stylesheet"]',
  )) {
    const style = source.cloneNode(true) as HTMLStyleElement | HTMLLinkElement;
    if (source instanceof HTMLLinkElement && style instanceof HTMLLinkElement)
      style.href = source.href;
    doc.head.append(style);
  }
  doc.body.style.margin = '0';
  const container = doc.createElement('div');
  container.className = 'immerslides-presenter';
  doc.body.append(container);
  return container;
}

/* Opens the presenter window. Returns null when the browser blocks the popup. */
function openPresenterWindow(title: string, lang: string) {
  const popup = window.open('', '_blank', 'popup,width=1360,height=900');
  if (!popup) return null;
  const container = createPresenterWindow(popup, title, lang);
  return { window: popup, container };
}

/* Watches the popup. Forgets it once it closes, and closes it with the main window. */
function usePresenterWatch(
  presenter: PresenterWindow | null,
  forget: (closing: PresenterWindow) => void,
) {
  useEffect(() => {
    if (!presenter) return;
    const closed = () => forget(presenter);
    const close = () => presenter.window.close();
    const check = window.setInterval(() => {
      if (presenter.window.closed) closed();
    }, 500);
    presenter.window.addEventListener('pagehide', closed);
    window.addEventListener('pagehide', close);
    return () => {
      window.clearInterval(check);
      presenter.window.removeEventListener('pagehide', closed);
      window.removeEventListener('pagehide', close);
      presenter.window.close();
    };
  }, [presenter, forget]);
}

function PresenterPortal({ presenter }: { presenter: PresenterWindow }) {
  return createPortal(
    <PresenterConsole popup={presenter.window} />,
    presenter.container,
  );
}

/* The popup the presenter owns, and the state that renders it. Closes the popup on unmount. */
function usePresenterWindow(deck: DeckDefinition) {
  const owned = useRef<PresenterWindow | null>(null);
  const [presenter, setPresenter] = useState<PresenterWindow | null>(null);
  const forget = useCallback((closing: PresenterWindow) => {
    if (owned.current === closing) owned.current = null;
    setPresenter((current) => (current === closing ? null : current));
  }, []);
  useEffect(
    () => () => {
      owned.current?.window.close();
      owned.current = null;
      setPresenter(null);
    },
    [deck],
  );
  return { owned, presenter, setPresenter, forget };
}

export function usePresenter(onFeedback: (message: string) => void) {
  const { deck } = usePlayback();
  const { locale, t } = useI18n();
  const { owned, presenter, setPresenter, forget } = usePresenterWindow(deck);
  const open = useCallback(() => {
    if (owned.current && !owned.current.window.closed) {
      owned.current.window.focus();
      return;
    }
    const next = openPresenterWindow(
      t('presenter.title', { deck: deck.title }),
      locale,
    );
    if (!next) {
      onFeedback(t('presenter.popupBlocked'));
      return;
    }
    owned.current = next;
    setPresenter(next);
    onFeedback('');
    next.window.focus();
  }, [owned, setPresenter, deck.title, locale, onFeedback, t]);
  usePresenterWatch(presenter, forget);
  return {
    open,
    view: presenter && <PresenterPortal presenter={presenter} />,
  };
}

/* Keys pressed in the presenter window move the audience's page too. */
function usePopupKeys(popup: Window, actions: PresentationActions) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.repeat ||
        event.defaultPrevented
      )
        return;
      const target = event.target as Element | null;
      if (
        target?.closest?.(
          'input,textarea,select,[contenteditable]:not([contenteditable="false"])',
        ) ||
        (event.key === ' ' && target?.closest?.('button,a'))
      )
        return;
      const action = getNavigationAction(event.key, actions);
      if (action) {
        event.preventDefault();
        action();
      }
    };
    popup.addEventListener('keydown', onKey);
    return () => popup.removeEventListener('keydown', onKey);
  }, [popup, actions]);
}

function TimerButtons({ timer }: { timer: Timer }) {
  const { t } = useI18n();
  return (
    <>
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={
          timer.running ? t('presenter.pauseTimer') : t('presenter.resumeTimer')
        }
        title={
          timer.running ? t('presenter.pauseTimer') : t('presenter.resumeTimer')
        }
        onClick={timer.toggle}
      >
        {timer.running ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={t('presenter.resetTimer')}
        title={t('presenter.resetTimer')}
        onClick={timer.reset}
      >
        <RotateCcw size={18} />
      </button>
    </>
  );
}

function PresenterClock() {
  const { t } = useI18n();
  const timer = useTimer();
  return (
    <div className="presenter-clock">
      <div>
        <span className="presenter-eyebrow">
          {timer.running ? t('presenter.elapsed') : t('presenter.paused')}
        </span>
        <output
          role="timer"
          aria-label={t('presenter.elapsed')}
          aria-live="off"
        >
          {timer.time}
        </output>
      </div>
      <TimerButtons timer={timer} />
    </div>
  );
}

function PresenterHeader({
  deck,
  popup,
}: {
  deck: DeckDefinition;
  popup: Window;
}) {
  const { t } = useI18n();
  return (
    <header className="presenter-header">
      <div className="presenter-heading">
        <span className="presenter-eyebrow">{t('presenter.eyebrow')}</span>
        <h1>{deck.title}</h1>
      </div>
      <PresenterClock />
      <button
        type="button"
        className="presenter-button presenter-icon"
        aria-label={t('presenter.close')}
        title={t('presenter.close')}
        onClick={() => popup.close()}
      >
        <X size={21} />
      </button>
    </header>
  );
}

type StepProps = {
  index: number;
  total: number;
  state: PlaybackState;
  finished: boolean;
  actions: PresentationActions;
};

function PreviousStep({ index, state, actions }: StepProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button"
      onClick={actions.previous}
      disabled={index === 0 && state.step === 0}
    >
      <ArrowLeft size={19} />
      {t('presenter.previousStep')}
    </button>
  );
}

function NextStep({ finished, actions }: StepProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button presenter-primary"
      onClick={actions.next}
      disabled={finished}
    >
      {t('presenter.nextStep')}
      <ArrowRight size={19} />
    </button>
  );
}

function StepButtons(props: StepProps) {
  const { index, total } = props;
  const { t } = useI18n();
  return (
    <div className="presenter-navigation-actions">
      <PreviousStep {...props} />
      <output
        className="presenter-page-count"
        aria-label={t('presenter.pageNumber')}
        aria-live="off"
      >
        {index + 1} / {total}
      </output>
      <NextStep {...props} />
    </div>
  );
}

function PresenterFooter({
  deck,
  index,
  state,
  finished,
  actions,
}: {
  deck: DeckDefinition;
  index: number;
  state: PlaybackState;
  finished: boolean;
  actions: PresentationActions;
}) {
  const { t } = useI18n();
  return (
    <footer className="presenter-navigation">
      <span>{t('presenter.audienceNote')}</span>
      <StepButtons
        index={index}
        total={deck.slides.length}
        state={state}
        finished={finished}
        actions={actions}
      />
    </footer>
  );
}

type GridProps = {
  deck: DeckDefinition;
  slide: SlideDefinition;
  index: number;
  state: PlaybackState;
  next: PlaybackState;
  nextIndex: number;
  nextSlide: SlideDefinition;
  finished: boolean;
};

/* The current slide, the next one, and the notes. */
function PresenterGrid(props: GridProps) {
  const { deck, slide, index, state, next, nextIndex, nextSlide, finished } =
    props;
  return (
    <main className="presenter-grid">
      <CurrentPanel
        deck={deck}
        slide={slide}
        index={index}
        total={deck.slides.length}
        cue={state}
      />
      <NextPanel
        deck={deck}
        next={next}
        nextIndex={nextIndex}
        nextSlide={nextSlide}
        finished={finished}
      />
      <NotesPanel slide={slide} />
    </main>
  );
}

function PresenterConsole({ popup }: Readonly<{ popup: Window }>) {
  const { deck, slide, state, index, actions } = usePlayback();
  const next = reduce(deck, state, { type: 'next' });
  const finished = next === state;
  const nextIndex = deck.slides.findIndex((item) => item.id === next.slideId);
  const nextSlide = deck.slides[nextIndex];
  usePopupKeys(popup, actions);
  return (
    <>
      <PresenterHeader deck={deck} popup={popup} />
      <PresenterGrid
        deck={deck}
        slide={slide}
        index={index}
        state={state}
        next={next}
        nextIndex={nextIndex}
        nextSlide={nextSlide}
        finished={finished}
      />
      <PresenterFooter
        deck={deck}
        index={index}
        state={state}
        finished={finished}
        actions={actions}
      />
    </>
  );
}
