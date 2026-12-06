import { isShown } from '../../flagship/chapters.js';
import type { ItemsProps } from './types.js';

/* One chapter's switch: its number, its title, and whether it is shown. */
export function ChapterItem({
  index,
  id,
  title,
  flags,
  ready,
  busy,
  onSet,
  value,
}: Omit<ItemsProps, 'deck'> & {
  index: number;
  id: string;
  title: string;
  value: boolean | undefined;
}) {
  const visibility = value === false ? 'hidden' : 'shown';
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={isShown(flags ?? {}, id)}
        disabled={!ready || busy.has(id)}
        onClick={() => onSet(id, value === false)}
      >
        {String(index + 1).padStart(2, '0')} {title}{' '}
        {busy.has(id) ? 'switching…' : visibility}
      </button>
    </li>
  );
}
