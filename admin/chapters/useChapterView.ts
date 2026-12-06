import type { DeckDefinition, SlideId } from 'immerslides';
import { type ChapterFlags, chapterOfSlides } from '../../flagship/chapters.js';

/* What the console shows for these flags: the chapter IDs, the chapter the presenter is on if the
   audience cannot see it, and whether the flags have loaded. */
export function useChapterView(
  deck: DeckDefinition,
  slideId: SlideId | undefined,
  flags: ChapterFlags | null,
) {
  const chapters = chapterOfSlides(deck);
  const chapterIds = (deck.chapters ?? []).map((chapter) => chapter.id);
  const current = slideId === undefined ? undefined : chapters.get(slideId);
  const hiddenChapter =
    current !== undefined && flags?.[current] === false ? current : undefined;
  return { chapterIds, hiddenChapter, ready: flags !== null };
}
