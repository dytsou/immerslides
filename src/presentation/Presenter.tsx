import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n/context.js';
import { usePlayback } from './context.js';
import { getNavigationAction } from './keyboard.js';
import { CurrentPanel, NextPanel, NotesPanel } from './PresenterPanels.js';
import { reduce } from './state.js';
import { useTimer } from './useTimer.js';

type PresenterWindow = { window: Window; container: HTMLDivElement };

export function usePresenter(onFeedback: (message: string) => void) {
  const { deck } = usePlayback();
  const { locale, t } = useI18n();
  const owned = useRef<PresenterWindow | null>(null);
  const [presenter, setPresenter] = useState<PresenterWindow | null>(null);
  const open = useCallback(() => {
    if (owned.current && !owned.current.window.closed) {
      owned.current.window.focus();
      return;
    }
    const popup = window.open('', '_blank', 'popup,width=1360,height=900');
    if (!popup) {
      onFeedback(t('presenter.popupBlocked'));
      return;
    }
    const doc = popup.document;
    doc.title = t('presenter.title', { deck: deck.title });
    doc.documentElement.lang = locale;
    const base = doc.createElement('base');
    base.href = document.baseURI;
    doc.head.append(base);
    for (const source of document.querySelectorAll(
      'style, link[rel="stylesheet"]',
    )) {
      const style = source.cloneNode(true) as
        | HTMLStyleElement
        | HTMLLinkElement;
      if (source instanceof HTMLLinkElement && style instanceof HTMLLinkElement)
        style.href = source.href;
      doc.head.append(style);
    }
    doc.body.style.margin = '0';
    const container = doc.createElement('div');
    container.className = 'immerslides-presenter';
    doc.body.append(container);
    const next = { window: popup, container };
    owned.current = next;
    setPresenter(next);
    onFeedback('');
    popup.focus();
  }, [deck.title, locale, onFeedback, t]);

  useEffect(
    () => () => {
      owned.current?.window.close();
      owned.current = null;
      setPresenter(null);
    },
    [deck],
  );

  useEffect(() => {
    if (!presenter) return;
    const closed = () => {
      if (owned.current === presenter) owned.current = null;
      setPresenter((current) => (current === presenter ? null : current));
    };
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
  }, [presenter]);

  return {
    open,
    view:
      presenter &&
      createPortal(
        <PresenterConsole popup={presenter.window} />,
        presenter.container,
      ),
  };
}

function PresenterConsole({ popup }: Readonly<{ popup: Window }>) {
  const { deck, slide, state, index, actions } = usePlayback();
  const { t } = useI18n();
  const timer = useTimer();
  const next = reduce(deck, state, { type: 'next' });
  const finished = next === state;
  const nextIndex = deck.slides.findIndex((item) => item.id === next.slideId);
  const nextSlide = deck.slides[nextIndex];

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

  return (
    <>
      <header className="presenter-header">
        <div className="presenter-heading">
          <span className="presenter-eyebrow">{t('presenter.eyebrow')}</span>
          <h1>{deck.title}</h1>
        </div>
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
          <button
            type="button"
            className="presenter-button presenter-icon"
            aria-label={
              timer.running
                ? t('presenter.pauseTimer')
                : t('presenter.resumeTimer')
            }
            title={
              timer.running
                ? t('presenter.pauseTimer')
                : t('presenter.resumeTimer')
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
        </div>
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
      <footer className="presenter-navigation">
        <span>{t('presenter.audienceNote')}</span>
        <div className="presenter-navigation-actions">
          <button
            type="button"
            className="presenter-button"
            onClick={actions.previous}
            disabled={index === 0 && state.step === 0}
          >
            <ArrowLeft size={19} />
            {t('presenter.previousStep')}
          </button>
          <output
            className="presenter-page-count"
            aria-label={t('presenter.pageNumber')}
            aria-live="off"
          >
            {index + 1} / {deck.slides.length}
          </output>
          <button
            type="button"
            className="presenter-button presenter-primary"
            onClick={actions.next}
            disabled={finished}
          >
            {t('presenter.nextStep')}
            <ArrowRight size={19} />
          </button>
        </div>
      </footer>
    </>
  );
}
