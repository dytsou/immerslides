import { useEffect, useRef } from 'react';
import { getSlideHref } from '../presentation/routing.js';
import type { DeckDefinition, SlideId } from '../presentation/types.js';
import {
  type Cue,
  openPresenterChannel,
  type PresenterMessage,
} from './channel.js';

/* Audience side of the presenter console. Render it inside the deck's `Controls` with the current
   slide and step (see PlayerControlsProps). It reports the position to any open console, and moves
   the audience to the position the console asks for. Render nothing; import it only in decks that
   use a console. */
export function PresenterSync({
  deck,
  channel,
  slideId,
  step,
}: {
  deck: DeckDefinition;
  channel: string;
  slideId: SlideId;
  step: number;
}): null {
  const latest = useRef<Cue>({ slideId, step });
  latest.current = { slideId, step };
  const link = useRef<{ post: (message: PresenterMessage) => void } | null>(
    null,
  );

  useEffect(() => {
    const open = openPresenterChannel(channel, (message) => {
      if (message.type === 'hello') {
        open.post({ type: 'state', cue: latest.current });
        return;
      }
      if (message.type === 'go') {
        const href = getSlideHref(deck, message.cue.slideId, message.cue.step);
        if (location.hash !== href) location.hash = href;
      }
    });
    link.current = open;
    return () => open.close();
  }, [channel, deck]);

  useEffect(() => {
    link.current?.post({ type: 'state', cue: { slideId, step } });
  }, [slideId, step]);
  return null;
}
