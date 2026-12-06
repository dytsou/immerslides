import { describe, expect, it } from 'vitest';
import {
  chapterOfSlides,
  hiddenChapters,
  visibleDeck,
} from '../flagship/chapters.js';
import type { DeckDefinition } from '../src/presentation/types.js';

/* A small deck: an opening slide, two chapters, and a closing slide that belongs to the second. */
const deck = {
  id: 'talk',
  title: 'Talk',
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'title', title: 'Title', steps: 1 },
    { id: 'a1', title: 'First', steps: 2 },
    { id: 'a2', title: 'First again', steps: 1 },
    { id: 'b1', title: 'Second', steps: 1 },
    { id: 'end', title: 'The end', steps: 1 },
  ],
  previews: [{ slideId: 'a1' }],
  chapters: [
    { id: 'one', title: 'One', slideId: 'a1' },
    { id: 'two', title: 'Two', slideId: 'b1' },
  ],
  RenderSlide: () => null,
} as unknown as DeckDefinition;

describe('chapterOfSlides', () => {
  it('assigns each slide to the last chapter that starts at or before it', () => {
    const chapters = chapterOfSlides(deck);
    expect(chapters.has('title')).toBe(false);
    expect(chapters.get('a2')).toBe('one');
    expect(chapters.get('b1')).toBe('two');
    expect(chapters.get('end')).toBe('two');
  });
});

describe('visibleDeck', () => {
  it('shows everything when no chapter is hidden', () => {
    const shown = visibleDeck(deck, {});
    expect(shown.slides.map((slide) => slide.id)).toEqual([
      'title',
      'a1',
      'a2',
      'b1',
      'end',
    ]);
    expect(shown.chapters?.map((chapter) => chapter.id)).toEqual([
      'one',
      'two',
    ]);
  });

  it('drops the slides of a hidden chapter and keeps the rest in order', () => {
    const shown = visibleDeck(deck, { two: false });
    expect(shown.slides.map((slide) => slide.id)).toEqual([
      'title',
      'a1',
      'a2',
    ]);
    expect(shown.chapters?.map((chapter) => chapter.id)).toEqual(['one']);
  });

  it('keeps each slug from the full deck, so links do not move', () => {
    const shown = visibleDeck(deck, { one: false });
    const full = visibleDeck(deck, {});
    for (const slide of shown.slides) {
      expect(slide.slug).toBe(full.slides.find((s) => s.id === slide.id)?.slug);
    }
  });

  it('keeps the preview when its slide is shown, and falls back to the first slide otherwise', () => {
    expect(visibleDeck(deck, { one: false }).previews).toEqual([
      { slideId: 'title' },
    ]);
    expect(visibleDeck(deck, {}).previews).toEqual([{ slideId: 'a1' }]);
  });

  it('adds the coming-soon slide while the last slide is hidden', () => {
    const comingSoon = {
      id: 'coming-soon',
      title: 'Not open yet',
      steps: 1,
      slug: 'coming-soon',
    };
    const shown = visibleDeck(deck, { two: false }, { comingSoon });
    expect(shown.slides.at(-1)?.id).toBe('coming-soon');
    expect(
      visibleDeck(deck, {}, { comingSoon }).slides.some(
        (s) => s.id === 'coming-soon',
      ),
    ).toBe(false);
  });

  it('treats a chapter without a flag as shown', () => {
    expect(visibleDeck(deck, { one: true }).slides.length).toBe(5);
  });
});

describe('hiddenChapters', () => {
  it('lists exactly the hidden chapter IDs', () => {
    expect(hiddenChapters(deck, {})).toBe('');
    expect(hiddenChapters(deck, { one: false, two: true })).toBe('one');
    expect(hiddenChapters(deck, { one: false, two: false })).toBe('one,two');
  });
});
