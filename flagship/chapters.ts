import {
  type DeckDefinition,
  getSlideHref,
  type SlideDefinition,
  type SlideId,
} from 'immerslides';

/* ───────── Chapter gate ─────────
   Hides chapters from the audience. Each chapter ID has a flag: shown or hidden. A chapter with no
   flag counts as shown, so with no flags the whole deck is shown. These functions are pure: the
   flags can come from flagship/client.tsx, from a test, or from anywhere else. */

/** Chapter ID → shown. */
export type ChapterFlags = Readonly<Record<string, boolean>>;

/** Chapter of every slide. A slide belongs to the last chapter that starts at or before it. Slides
    before the first chapter belong to no chapter, and they always show. */
export function chapterOfSlides(deck: DeckDefinition): Map<SlideId, string> {
  const starts = new Map(
    (deck.chapters ?? []).map((chapter) => [chapter.slideId, chapter.id]),
  );
  const out = new Map<SlideId, string>();
  let chapter: string | undefined;
  for (const slide of deck.slides) {
    chapter = starts.get(slide.id) ?? chapter;
    if (chapter !== undefined) out.set(slide.id, chapter);
  }
  return out;
}

/** Joined IDs of the hidden chapters. The value changes exactly when the visible deck does. */
export function hiddenChapters(
  deck: DeckDefinition,
  flags: ChapterFlags,
): string {
  return (deck.chapters ?? [])
    .filter((chapter) => flags[chapter.id] === false)
    .map((chapter) => chapter.id)
    .join(',');
}

const slugOf = (deck: DeckDefinition, id: SlideId) =>
  decodeURIComponent(getSlideHref(deck, id).slice(2));

/** The deck without the slides of hidden chapters. Each slide keeps the slug it has in the full
    deck, so a link still works while chapters open and close. `comingSoon`, when given, is added
    as the last slide while the deck's last slide is hidden. */
export function visibleDeck(
  deck: DeckDefinition,
  flags: ChapterFlags,
  options: { comingSoon?: SlideDefinition } = {},
): DeckDefinition {
  const chapters = chapterOfSlides(deck);
  const shown = (id: SlideId) => {
    const chapter = chapters.get(id);
    return chapter === undefined || flags[chapter] !== false;
  };
  const slides: SlideDefinition[] = deck.slides
    .filter((slide) => shown(slide.id))
    .map((slide) => ({ ...slide, slug: slugOf(deck, slide.id) }));
  const last = deck.slides[deck.slides.length - 1];
  if (options.comingSoon && last && !shown(last.id)) {
    slides.push(options.comingSoon);
  }
  const previews = deck.previews.filter((preview) => shown(preview.slideId));
  return {
    ...deck,
    slides,
    chapters: deck.chapters?.filter((chapter) => shown(chapter.slideId)),
    previews:
      previews.length > 0
        ? previews
        : slides.slice(0, 1).map((slide) => ({ slideId: slide.id })),
  };
}
