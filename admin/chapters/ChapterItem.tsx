import { isShown } from '../../flagship/chapters.js';
import type { ItemsProps } from './types.js';

/* The label of a chapter that is not switching: shown or hidden. */
function stateLabel(shown: boolean, labels: ItemsProps['labels']) {
  return shown ? labels.shown : labels.hidden;
}

/* One chapter as a card: its number, its title, and whether it is shown. */
export function ChapterItem({
  index,
  id,
  title,
  flags,
  ready,
  busy,
  onSet,
  value,
  labels,
}: Omit<ItemsProps, 'deck'> & {
  index: number;
  id: string;
  title: string;
  value: boolean | undefined;
}) {
  const shown = value !== false;
  const status = busy.has(id) ? labels.switching : stateLabel(shown, labels);
  return (
    <li>
      <button
        type="button"
        role="switch"
        className="chapter-card"
        aria-checked={isShown(flags ?? {}, id)}
        disabled={!ready || busy.has(id)}
        onClick={() => onSet(id, !shown)}
      >
        <span className="chapter-number">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="chapter-text">
          <span className="chapter-title">{title}</span>
          <span className="chapter-status">{status}</span>
        </span>
      </button>
    </li>
  );
}
