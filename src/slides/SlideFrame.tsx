import type { ReactNode } from 'react';
import { useI18n } from '../i18n/context.js';
import { localizeDeck } from '../i18n/deck.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
} from '../presentation/types.js';
import { ChapterRail, chapterPosition } from './ChapterRail.js';

export type SlideFrameProps = {
  deck: DeckDefinition;
  slide: SlideDefinition;
  /** `image` fills the slide: no rail, heading or footer. */
  layout?: 'content' | 'cover' | 'ending' | 'image';
  /** Set false to hide the heading. Only content pages have one. */
  header?: boolean;
  /** Footer text, or false to hide the footer. */
  footer?: ReactNode | false;
  still?: boolean;
  mode?: 'playback' | 'preview';
  actions?: PresentationActions;
  children: ReactNode;
};

/* The chapter name and the slide title, above the content. */
function FrameHeading({ label, title }: { label: ReactNode; title: string }) {
  return (
    <header className="immerslides-heading">
      <p>{label}</p>
      <h1>{title}</h1>
    </header>
  );
}

/* The deck title (or the footer text you give) and the page number. */
function FrameFooter({
  footer,
  deck,
  index,
}: {
  footer: ReactNode | undefined;
  deck: DeckDefinition;
  index: number;
}) {
  return (
    <footer className="immerslides-footer">
      <span>{footer === undefined ? deck.title : footer}</span>
      <span>
        {index + 1} / {deck.slides.length}
      </span>
    </footer>
  );
}

export function SlideFrame(props: Readonly<SlideFrameProps>) {
  const { deck: source, slide, layout = 'content', header = true } = props;
  const { footer, still = false, mode = 'playback', actions, children } = props;
  const { locale } = useI18n();
  const deck = localizeDeck(source, locale);
  const index = deck.slides.findIndex((item) => item.id === slide.id);
  const title = deck.slides[index]?.title ?? slide.title;
  const chapters = deck.chapters ?? [];
  const chapter = chapters[chapterPosition(deck, slide)];
  const rail = layout === 'content' && chapter;
  const showHeader = layout === 'content' && header;
  const showFooter = layout !== 'image' && footer !== false;
  return (
    <section
      className={`immerslides-slide ${layout} ${rail ? 'with-rail' : ''}`}
      data-still={still || undefined}
      data-mode={mode}
      data-slide={slide.id}
      aria-label={title}
    >
      {rail && <ChapterRail deck={deck} slide={slide} onJump={actions?.jump} />}
      {showHeader && (
        <FrameHeading label={chapter?.title ?? deck.title} title={title} />
      )}
      <div className="immerslides-body">{children}</div>
      {showFooter && <FrameFooter footer={footer} deck={deck} index={index} />}
    </section>
  );
}
