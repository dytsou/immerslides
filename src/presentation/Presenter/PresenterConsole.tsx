import { usePlayback } from '../context/index.js';

import { PresenterFooter } from './PresenterFooter.js';
import { PresenterGrid } from './PresenterGrid.js';
import { PresenterHeader } from './PresenterHeader.js';
import { useNextStep } from './useNextStep.js';
import { usePopupKeys } from './usePopupKeys.js';

export function PresenterConsole({ popup }: Readonly<{ popup: Window }>) {
  const { deck, slide, state, index, actions } = usePlayback();
  const { next, finished, nextIndex, nextSlide } = useNextStep(deck, state);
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
