import { SitePage } from '../SitePage/index.js';
import type { SiteState } from './types.js';

/* One page per slide, placed on the track. Nothing renders until the screen size is known. */
export function PageList({ site }: { site: SiteState }) {
  const { deck, reduced, track, viewport } = site;
  return viewport
    ? deck.slides.map((slide, index) => (
        <SitePage
          key={String(slide.id)}
          deck={deck}
          index={index}
          slug={site.routes.slides.get(slide.id)!.slug}
          viewport={viewport}
          reduced={reduced}
          segment={reduced ? null : (track?.segments[index] ?? null)}
          view={site.views[index]}
          actions={site.actions[index]}
          onLayout={site.onLayout}
          sections={site.refs.sections}
          minScale={site.minScale}
          column={Boolean(track?.column)}
        />
      ))
    : null;
}
