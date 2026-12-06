import { ConsoleButton } from './ConsoleButton.js';
import { useConsoleShortcut } from './useConsoleShortcut.js';
import { usePresenterSession } from './usePresenterSession.js';

/** Opens the console in its own window. Renders nothing without a presenter session. With a
    session, `P` opens the console too, as the built-in presenter did. Turn the built-in presenter
    off with `presenter: false` on the deck, or its `P` shortcut stays. */
export function PresenterConsoleButton(props: { api: string; name?: string }) {
  const { api, name } = props;
  const session = usePresenterSession(api);
  useConsoleShortcut(api, session.authenticated);
  return session.authenticated ? <ConsoleButton api={api} name={name} /> : null;
}

export type { PresenterSession } from './types.js';
export { usePresenterSession } from './usePresenterSession.js';
