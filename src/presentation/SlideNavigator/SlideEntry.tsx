import { SlidePreview } from '../SlidePreview/index.js';
import { EntryButton } from './EntryButton.js';
import { MarkButton } from './MarkButton.js';
import type { EntryProps } from './types.js';

export function SlideEntry(props: Readonly<EntryProps>) {
  const { slide, index, context } = props;
  const { deck, selectedId, view, markedSlides, onToggleMark } = context;
  return (
    <li className={slide.id === selectedId ? 'selected' : undefined}>
      {view === 'thumbnails' && <SlidePreview deck={deck} slideId={slide.id} />}
      <EntryButton
        slide={slide}
        index={index}
        current={slide.id === selectedId}
        context={context}
      />
      {markedSlides && onToggleMark && (
        <MarkButton
          slide={slide}
          index={index}
          marked={markedSlides}
          filter={context.filter}
          markedFilter={context.markedFilter}
          onToggle={onToggleMark}
        />
      )}
    </li>
  );
}
