import { HelpDialog } from './HelpDialog.js';
import { NavigatorDialog } from './NavigatorDialog.js';
import type { Runtime } from './types.js';
import type { Dialogs } from './useDialogs.js';

/* The navigator and help dialogs, each shown only while it is open. */
export function PlayerDialogs({
  runtime,
  dialogs,
}: Readonly<{
  runtime: Runtime;
  dialogs: Dialogs;
}>) {
  const { deck, slide, actions } = runtime;
  return (
    <>
      {dialogs.menu && (
        <NavigatorDialog
          deck={deck}
          slideId={slide.id}
          actions={actions}
          dialogs={dialogs}
        />
      )}
      {dialogs.help && (
        <HelpDialog deck={deck} actions={actions} dialogs={dialogs} />
      )}
    </>
  );
}
