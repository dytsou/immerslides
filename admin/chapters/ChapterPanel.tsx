import { ChapterHeading } from './ChapterHeading.js';
import { ChapterItems } from './ChapterItems.js';
import { HiddenWarning } from './HiddenWarning.js';
import type { PanelProps } from './types.js';
import { useChapterView } from './useChapterView.js';

/* The heading, the warning for a hidden chapter, and the chapter switches. */
export function ChapterPanel(props: Readonly<PanelProps>) {
  const { deck, slideId, flags, busy, setSome, labels } = props;
  const { chapterIds, hiddenChapter, ready } = useChapterView(
    deck,
    slideId,
    flags,
  );
  return (
    <>
      <ChapterHeading
        ready={ready}
        flags={flags}
        chapterIds={chapterIds}
        onSetAll={(shown) => setSome(chapterIds, shown)}
        labels={labels}
      />
      {hiddenChapter !== undefined && (
        <HiddenWarning
          onShow={() => setSome([hiddenChapter], true)}
          labels={labels}
        />
      )}
      <ChapterItems
        deck={deck}
        flags={flags}
        ready={ready}
        busy={busy}
        onSet={(id, shown) => setSome([id], shown)}
        labels={labels}
      />
    </>
  );
}
