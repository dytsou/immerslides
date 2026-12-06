import { ChapterItem } from './ChapterItem.js';
import type { ItemsProps } from './types.js';

export function ChapterItems(props: Readonly<ItemsProps>) {
  const { deck, flags, ready, busy, onSet, labels } = props;
  return (
    <ol>
      {(deck.chapters ?? []).map((chapter, i) => (
        <ChapterItem
          key={chapter.id}
          index={i}
          id={chapter.id}
          title={chapter.title}
          value={flags?.[chapter.id]}
          flags={flags}
          ready={ready}
          busy={busy}
          onSet={onSet}
          labels={labels}
        />
      ))}
    </ol>
  );
}
