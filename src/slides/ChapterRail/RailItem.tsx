import { railOpacity } from './helpers.js';
import type { Chapter, Jump } from './types.js';

/* One chapter on the rail: its number, and its title. Chapters far from the current one are dimmed. */
export function RailItem(
  props: Readonly<{
    chapter: Chapter;
    index: number;
    current: number;
    number: number | null;
    onJump?: Jump;
  }>,
) {
  const { chapter, index, current, number, onJump } = props;
  return (
    <li aria-current={index === current ? 'step' : undefined}>
      <button
        type="button"
        disabled={!onJump}
        tabIndex={onJump && Math.abs(index - current) <= 1 ? 0 : -1}
        onClick={() => onJump?.(chapter.slideId)}
      >
        <span
          className="immerslides-rail-label"
          style={{
            transform: `scale(${index === current ? 1 : 0.78})`,
            opacity: railOpacity(index, current),
          }}
        >
          {number !== null && <span>{String(number).padStart(2, '0')}</span>}
          <b>{chapter.title}</b>
        </span>
      </button>
    </li>
  );
}
