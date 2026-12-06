import { SlideEntry } from './SlideEntry.js';
import type { NavigatorContext, SlideGroup } from './types.js';

export function SlideList({
  group,
  context,
}: Readonly<{
  group: SlideGroup;
  context: NavigatorContext;
}>) {
  return (
    <ol
      className={`slide-list${group.id === null ? ' ungrouped' : ''}`}
      aria-label={group.title}
    >
      {group.slides.map(({ slide, index }) => (
        <SlideEntry
          key={slide.id}
          slide={slide}
          index={index}
          context={context}
        />
      ))}
    </ol>
  );
}
