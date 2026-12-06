import { isLocale } from '../i18n/messages.js';
import { createSlideRoutes } from './routing.js';
import type { DeckDefinition } from './types.js';

/* Deck definition and its checks. Kept apart from types.ts so that the types module depends on nothing
   in the routing code, which in turn depends on the deck types. */
export type * from './types.js';

export function defineDeck<T extends DeckDefinition>(deck: T): T {
  assertDeckId(deck);
  assertUniqueSlides(deck);
  assertStageSize(deck);
  assertSlideSteps(deck);
  assertSlideIds(deck);
  assertDeckVersion(deck);
  assertPreviews(deck);
  const chapterIds = assertChapters(deck);
  assertTranslations(deck, chapterIds);
  createSlideRoutes(deck);
  return deck;
}

function assertDeckId(deck: DeckDefinition): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(deck.id))
    throw new Error('Deck IDs must be URL-safe slugs.');
}

function assertUniqueSlides(deck: DeckDefinition): void {
  if (
    !deck.slides.length ||
    new Set(deck.slides.map((slide) => String(slide.id))).size !==
      deck.slides.length
  )
    throw new Error(`Deck ${deck.id} needs slides with unique IDs.`);
}

function assertStageSize(deck: DeckDefinition): void {
  if (
    !Number.isFinite(deck.size.width) ||
    !Number.isFinite(deck.size.height) ||
    deck.size.width <= 0 ||
    deck.size.height <= 0
  )
    throw new Error(`Deck ${deck.id} needs a positive stage size.`);
}

function assertSlideSteps(deck: DeckDefinition): void {
  for (const slide of deck.slides)
    if (!Number.isInteger(slide.steps) || slide.steps < 1)
      throw new Error(`Slide ${slide.id} needs at least one step.`);
}

function assertSlideIds(deck: DeckDefinition): void {
  for (const slide of deck.slides)
    if (
      typeof slide.id === 'number'
        ? !Number.isFinite(slide.id)
        : typeof slide.id !== 'string' || !slide.id.trim()
    )
      throw new Error('Slide IDs must be nonempty strings or finite numbers.');
}

function assertDeckVersion(deck: DeckDefinition): void {
  if (
    deck.version !== undefined &&
    (!Number.isSafeInteger(deck.version) || deck.version < 1)
  )
    throw new Error('Deck versions must be positive integers.');
}

function assertPreviews(deck: DeckDefinition): void {
  for (const preview of deck.previews) {
    const slide = deck.slides.find((slide) => slide.id === preview.slideId);
    if (
      !slide ||
      (preview.step !== undefined &&
        (!Number.isInteger(preview.step) ||
          preview.step < 0 ||
          preview.step >= slide.steps))
    )
      throw new Error(`Invalid preview in deck ${deck.id}.`);
  }
}

function assertChapters(deck: DeckDefinition): Set<string> {
  let previousChapter = -1;
  const chapterIds = new Set<string>();
  for (const chapter of deck.chapters ?? []) {
    const index = deck.slides.findIndex(
      (slide) => slide.id === chapter.slideId,
    );
    if (!chapter.id || chapterIds.has(chapter.id) || index <= previousChapter)
      throw new Error(
        'Chapters need unique IDs and existing start slides in presentation order.',
      );
    chapterIds.add(chapter.id);
    previousChapter = index;
  }
  return chapterIds;
}

function assertTranslations(
  deck: DeckDefinition,
  chapterIds: ReadonlySet<string>,
): void {
  const slideKeys = new Set(deck.slides.map((slide) => String(slide.id)));
  for (const [locale, translation] of Object.entries(deck.translations ?? {})) {
    if (!isLocale(locale))
      throw new Error(`Deck ${deck.id} has an unsupported locale: ${locale}.`);
    for (const key of Object.keys(translation?.slides ?? {}))
      if (!slideKeys.has(key))
        throw new Error(
          `Translation ${locale} in deck ${deck.id} names unknown slide ${key}.`,
        );
    for (const key of Object.keys(translation?.chapters ?? {}))
      if (!chapterIds.has(key))
        throw new Error(
          `Translation ${locale} in deck ${deck.id} names unknown chapter ${key}.`,
        );
  }
}
