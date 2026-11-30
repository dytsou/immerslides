import { useCallback, useEffect, useRef, useState } from 'react';
import type { DeckDefinition } from '../presentation/types.js';
import { type Cue, openPresenterChannel, sameCue, stepCue } from './channel.js';

/* The console's state: which slide and step the audience is on, whether the audience window is
   linked, how to move it, and the keyboard shortcuts that move it. */
export function usePresenterConsole({
  deck,
  channel,
}: {
  deck: DeckDefinition;
  channel: string;
}) {
  const slides = deck.slides;
  const [cue, setCue] = useState<Cue>({ slideId: slides[0].id, step: 0 });
  const [linked, setLinked] = useState(false);
  const link = useRef<ReturnType<typeof openPresenterChannel> | null>(null);

  useEffect(() => {
    const open = openPresenterChannel(channel, (message) => {
      if (message.type !== 'state') return;
      if (!slides.some((slide) => slide.id === message.cue.slideId)) return;
      setLinked(true);
      setCue((current) =>
        sameCue(current, message.cue) ? current : message.cue,
      );
    });
    link.current = open;
    open.post({ type: 'hello' });
    return () => open.close();
  }, [channel, slides]);

  const go = useCallback((next: Cue) => {
    setCue(next);
    link.current?.post({ type: 'go', cue: next });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat)
        return;
      if (
        (event.target as Element | null)?.closest?.(
          'input,textarea,select,button,a',
        )
      )
        return;
      const forward = [
        'ArrowRight',
        'ArrowDown',
        'PageDown',
        ' ',
        'Enter',
      ].includes(event.key);
      const back = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(
        event.key,
      );
      if (!forward && !back) return;
      event.preventDefault();
      go(stepCue(deck, cue, forward ? 1 : -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cue, deck, go]);

  const index = Math.max(
    0,
    slides.findIndex((slide) => slide.id === cue.slideId),
  );
  const slide = slides[index];
  const next = stepCue(deck, cue, 1);
  const finished = sameCue(next, cue);
  const nextIndex = slides.findIndex((item) => item.id === next.slideId);
  const nextSlide = slides[Math.max(0, nextIndex)];
  const atStart = index === 0 && cue.step === 0;
  const previous = stepCue(deck, cue, -1);

  return {
    cue,
    linked,
    go,
    index,
    slide,
    next,
    nextIndex,
    nextSlide,
    finished,
    atStart,
    previous,
  };
}

export type PresenterConsoleState = ReturnType<typeof usePresenterConsole>;
