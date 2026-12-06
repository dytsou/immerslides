import type { SlideDefinition } from '../../presentation/types.js';
import { useTimer } from '../../presentation/useTimer.js';
import { ConsoleLayout } from '../ConsoleLayout/index.js';
import { usePresenterConsole } from '../usePresenterConsole.js';
import type { PresenterConsoleProps } from './types.js';
import { useAudienceOpener } from './useAudienceOpener.js';
import { useCueReport } from './useCueReport.js';

export function ConsoleScreen(
  props: Readonly<Omit<PresenterConsoleProps, 'locale'>>,
) {
  const { deck, channel, audienceHref, header, panels, onCueChange } = props;
  const view = usePresenterConsole({ deck, channel });
  const timer = useTimer();
  const { cue } = view;
  useCueReport(onCueChange, cue);

  const openAudience = useAudienceOpener(audienceHref, deck, view.cue, channel);

  return (
    <ConsoleLayout
      deck={deck}
      view={view}
      timer={timer}
      audienceHref={audienceHref}
      header={header}
      panels={panels}
      onOpenAudience={openAudience}
      onPrevious={() => view.go(view.previous)}
      onNext={() => view.go(view.next)}
      onJump={(slide: SlideDefinition) =>
        view.go({ slideId: slide.id, step: 0 })
      }
    />
  );
}
