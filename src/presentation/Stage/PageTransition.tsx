import { transitionName } from './helpers.js';
import { IncomingPage } from './IncomingPage.js';

import { OutgoingPage } from './OutgoingPage.js';
import type { LayerProps } from './types.js';

/* The outgoing and incoming pages, inside the element that transitions between them. */
export function PageTransition(props: Readonly<LayerProps>) {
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
