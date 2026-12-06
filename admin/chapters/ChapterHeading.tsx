import type { ChapterFlags } from '../../flagship/chapters.js';

import { isShown } from '../../flagship/chapters.js';

export function ChapterHeading({
  ready,
  flags,
  chapterIds,
  onSetAll,
}: {
  ready: boolean;
  flags: ChapterFlags | null;
  chapterIds: string[];
  onSetAll: (shown: boolean) => void;
}) {
  return (
    <div className="presenter-panel-heading">
      <h2>Chapters</h2>
      <span role="status">
        {ready
          ? `${chapterIds.filter((id) => isShown(flags ?? {}, id)).length} / ${chapterIds.length} shown`
          : 'Loading…'}
      </span>
      <div>
        <button type="button" disabled={!ready} onClick={() => onSetAll(true)}>
          All on
        </button>
        <button type="button" disabled={!ready} onClick={() => onSetAll(false)}>
          All off
        </button>
      </div>
    </div>
  );
}
