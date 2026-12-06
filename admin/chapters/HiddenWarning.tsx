import type { ChapterLabels } from './labels.js';

export function HiddenWarning({
  onShow,
  labels,
}: Readonly<{ onShow: () => void; labels: ChapterLabels }>) {
  return (
    <div role="alert" className="presenter-hidden-warning">
      <span>{labels.hiddenWarning}</span>
      <button type="button" onClick={onShow}>
        {labels.showChapter}
      </button>
    </div>
  );
}
