import { I18nProvider } from '../../i18n/context/index.js';
import { ConsoleScreen } from './ConsoleScreen.js';
import type { PresenterConsoleProps } from './types.js';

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

export type { PresenterConsoleProps } from './types.js';
