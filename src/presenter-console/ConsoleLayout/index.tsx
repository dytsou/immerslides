import { ConsoleHeader } from '../ConsoleHeader/index.js';
import { ConsoleNavigation } from '../ConsoleNavigation/index.js';
import { ConsolePanelGrid } from './ConsolePanelGrid.js';
import type { ConsoleLayoutProps } from './types.js';

/* Places the header, the three panels, and the navigation bar. It holds no state of its own. */
export function ConsoleLayout(props: ConsoleLayoutProps) {
  const { deck, view, timer, audienceHref, header, onOpenAudience } = props;
  return (
    <div className="immerslides-presenter">
      <ConsoleHeader
        deck={deck}
        timer={timer}
        audienceHref={audienceHref}
        onOpenAudience={onOpenAudience}
        header={header}
      />
      <ConsolePanelGrid deck={deck} view={view} panels={props.panels} />
      <ConsoleNavigation
        linked={view.linked}
        slides={deck.slides}
        slide={view.slide}
        index={view.index}
        atStart={view.atStart}
        finished={view.finished}
        onPrevious={props.onPrevious}
        onNext={props.onNext}
        onJump={props.onJump}
      />
    </div>
  );
}
