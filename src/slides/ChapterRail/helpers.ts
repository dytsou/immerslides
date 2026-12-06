import type {
  DeckDefinition,
  SlideDefinition,
} from '../../presentation/types.js';

import type { Chapter } from './types.js';

export function chapterPosition(deck: DeckDefinition, slide: SlideDefinition) {
  const index = deck.slides.findIndex((item) => item.id === slide.id);
  return (deck.chapters ?? []).findLastIndex(
    (chapter) =>
      deck.slides.findIndex((item) => item.id === chapter.slideId) <= index,
  );
}

export function railOpacity(index: number, current: number): number {
  if (index === current) return 1;
  return Math.abs(index - current) <= 1 ? 0.5 : 0.2;
}

/* Each numbered chapter counts up from 1. Unnumbered chapters have no number. */
export function chapterNumbers(chapters: readonly Chapter[]) {
  let next = 0;
  return chapters.map((chapter) =>
    chapter.numbered === false ? null : ++next,
  );
}
