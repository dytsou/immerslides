import { useI18n } from '../../i18n/context/index.js';
import { localizeDeck } from '../../i18n/deck.js';
import { chapterPosition } from '../ChapterRail/helpers.js';
import type { SlideFrameProps } from './types.js';

/* What a frame shows for its slide: the localized deck, the title, the chapter, and which parts show. */
export function useFrameModel(props: Readonly<SlideFrameProps>) {
  const {
    deck: source,
    slide,
    layout = 'content',
    header = true,
    footer,
  } = props;
  const { locale } = useI18n();
  const deck = localizeDeck(source, locale);
  const index = deck.slides.findIndex((item) => item.id === slide.id);
  const title = deck.slides[index]?.title ?? slide.title;
  const chapters = deck.chapters ?? [];
  const chapter = chapters[chapterPosition(deck, slide)];
  const rail = layout === 'content' && chapter;
  const showHeader = layout === 'content' && header;
  const showFooter = layout !== 'image' && footer !== false;
  return { deck, index, title, chapter, rail, showHeader, showFooter };
}
