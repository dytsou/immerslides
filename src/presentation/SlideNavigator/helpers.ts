import { defaultLocale, messages } from '../../i18n/messages.js';
import type { DeckDefinition, SlideId } from '../types.js';

import type { SlideGroup } from './types.js';

export function groupSlides(
  deck: DeckDefinition,
  included?: ReadonlySet<SlideId>,
  ungroupedTitle = messages[defaultLocale]['navigator.ungrouped'],
): SlideGroup[] {
  const groups: SlideGroup[] = [];
  let chapterIndex = 0;
  for (const [index, slide] of deck.slides.entries()) {
    const chapter = deck.chapters?.[chapterIndex];
    if (chapter?.slideId === slide.id) {
      groups.push({ id: chapter.id, title: chapter.title, slides: [] });
      chapterIndex++;
    }
    if (!groups.length)
      groups.push({ id: null, title: ungroupedTitle, slides: [] });
    if (!included || included.has(slide.id))
      groups.at(-1)!.slides.push({ slide, index });
  }
  return groups.filter((group) => group.slides.length);
}
