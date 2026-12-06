import { consoleLabel } from './consoleLabel.js';

/* The button that opens the presenter console in its own window. */
export function ConsoleButton(props: Readonly<{ api: string; name?: string }>) {
  const { api, name } = props;
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={consoleLabel(name)}
      title={consoleLabel(name)}
      onClick={() => window.open(`${api}/`, 'presenter-console')}
    >
      Console
    </button>
  );
}
