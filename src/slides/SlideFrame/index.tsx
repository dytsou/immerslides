import { ChapterRail } from '../ChapterRail/index.js';
import { FrameFooter } from './FrameFooter.js';
import { FrameHeading } from './FrameHeading.js';
import type { SlideFrameProps } from './types.js';
import { useFrameModel } from './useFrameModel.js';

export function SlideFrame(props: Readonly<SlideFrameProps>) {
  const { slide, layout = 'content', footer, still = false } = props;
  const { mode = 'playback', actions, children } = props;
  const { deck, index, title, chapter, rail, showHeader, showFooter } =
    useFrameModel(props);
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

export type { SlideFrameProps } from './types.js';
