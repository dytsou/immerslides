import { SitePages } from './SitePages.js';
import type { SiteState } from './types.js';

export function SiteTrack({ site }: Readonly<{ site: SiteState }>) {
  const { reduced, track, refs } = site;
  return (
    <div
      className="immersite-track"
      ref={refs.trackElement}
      style={!reduced && track ? { height: track.height } : undefined}
    >
      <SitePages site={site} />
    </div>
  );
}
