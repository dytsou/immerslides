import type { ChapterFlags } from '../../flagship/chapters.js';

import { isShown } from '../../flagship/chapters.js';
import type { ChapterLabels } from './labels.js';

export function ChapterHeading({
  ready,
  flags,
  chapterIds,
  onSetAll,
  labels,
}: Readonly<{
  ready: boolean;
  flags: ChapterFlags | null;
  chapterIds: string[];
  onSetAll: (shown: boolean) => void;
  labels: ChapterLabels;
}>) {
  const shown = chapterIds.filter((id) => isShown(flags ?? {}, id)).length;
  return (
    <div className="presenter-panel-heading">
      <h2>{labels.chapters}</h2>
      <output>
        {ready ? labels.shownCount(shown, chapterIds.length) : labels.loading}
      </output>
      <div className="presenter-panel-actions">
        <button type="button" disabled={!ready} onClick={() => onSetAll(true)}>
          {labels.allOn}
        </button>
        <button type="button" disabled={!ready} onClick={() => onSetAll(false)}>
          {labels.allOff}
        </button>
      </div>
    </div>
  );
}
