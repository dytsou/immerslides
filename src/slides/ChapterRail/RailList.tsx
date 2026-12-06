import { RailItem } from './RailItem.js';
import type { Chapter, Jump } from './types.js';

/* The chapters, moved so the current one sits in the middle of the window. */
export function RailList(
  props: Readonly<{
    chapters: readonly Chapter[];
    current: number;
    numbers: (number | null)[];
    onJump?: Jump;
  }>,
) {
  const { chapters, current, numbers, onJump } = props;
  return (
    <ol style={{ transform: `translateY(${80 - current * 80}px)` }}>
      {chapters.map((chapter, index) => (
        <RailItem
          key={chapter.id}
          chapter={chapter}
          index={index}
          current={current}
          number={numbers[index]}
          onJump={onJump}
        />
      ))}
    </ol>
  );
}
