import { PageList } from './PageList.js';
import type { SiteState } from './types.js';

/* The pages as they are, or in one column behind a window when the track is a column. */
export function SitePages({ site }: { site: SiteState }) {
  const { reduced, track, viewport, refs } = site;
  return !viewport || reduced || !track?.column ? (
    <PageList site={site} />
  ) : (
    <div className="immersite-window" style={{ height: viewport.height }}>
      <div
        className="immersite-column"
        ref={refs.columnElement}
        style={{ height: track.column.height }}
      >
        <PageList site={site} />
      </div>
    </div>
  );
}
