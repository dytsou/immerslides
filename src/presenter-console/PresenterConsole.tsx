import { type ReactNode, useEffect, useRef } from 'react';
import { I18nProvider } from '../i18n/context.js';
import type { Locale } from '../i18n/messages.js';
import { getSlideHref } from '../presentation/routing.js';
import type { DeckDefinition, SlideDefinition } from '../presentation/types.js';
import { useTimer } from '../presentation/useTimer.js';
import { ConsoleLayout } from './ConsoleLayout.js';
import type { Cue } from './channel.js';
import { usePresenterConsole } from './usePresenterConsole.js';

export type PresenterConsoleProps = {
  deck: DeckDefinition;
  /** Must match the channel given to PresenterSync on the audience page. */
  channel: string;
  /** The audience page. The console opens it in a window when this is set. */
  audienceHref?: string;
  /** Extra controls from the host app, such as a sign-out form. The package adds none. */
  header?: ReactNode;
  /** Extra panels from the host app, placed after the notes (for example chapter switches). */
  panels?: ReactNode;
  /** Called after the console's cue changes, for example to publish it to a live room. */
  onCueChange?: (cue: Cue) => void;
  locale?: Locale;
};

/* Presenter console: a standalone page that drives an audience page in another window of the same
   browser. It is optional. Mount it on its own route, and pass the deck and the channel name.

   Layers, outside in: the locale provider, then the screen (state and timer), then the layout, then
   the parts. Each part can be used on its own. */
export function PresenterConsole({
  locale,
  ...props
}: Readonly<PresenterConsoleProps>) {
  return (
    <I18nProvider locale={locale}>
      <ConsoleScreen {...props} />
    </I18nProvider>
  );
}

/* Reports each cue change to the owner, through the newest callback. */
function useCueReport(
  onCueChange: PresenterConsoleProps['onCueChange'],
  cue: ReturnType<typeof usePresenterConsole>['cue'],
) {
  const report = useRef(onCueChange);
  report.current = onCueChange;
  useEffect(() => {
    report.current?.(cue);
  }, [cue]);
}

/* Opens the audience page at the presenter's current slide, in its own window. */
function openAudienceAt(
  audienceHref: string,
  deck: DeckDefinition,
  cue: ReturnType<typeof usePresenterConsole>['cue'],
  channel: string,
) {
  const url = new URL(audienceHref, location.href);
  url.hash = getSlideHref(deck, cue.slideId, cue.step);
  window.open(url, `${channel}:audience`);
}

function ConsoleScreen(props: Readonly<Omit<PresenterConsoleProps, 'locale'>>) {
  const { deck, channel, audienceHref, header, panels, onCueChange } = props;
  const view = usePresenterConsole({ deck, channel });
  const timer = useTimer();
  const { cue } = view;
  useCueReport(onCueChange, cue);

  const openAudience = () => {
    if (audienceHref) openAudienceAt(audienceHref, deck, view.cue, channel);
  };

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
