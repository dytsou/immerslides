import { slideHref } from '../../presentation/routing.js';
import { SiteContext } from '../context.js';
import { PresentationLink } from './PresentationLink.js';
import { SiteTrack } from './SiteTrack.js';
import type { FrameProps } from './types.js';
import { useFrameState } from './useFrameState.js';

export function SiteFrame(props: Readonly<FrameProps>) {
  const { site, presentationHref } = props;
  const { deck, routes, ready, refs } = site;
  const { front, frontStep, motion } = useFrameState(site);
  return (
    <SiteContext.Provider value={motion}>
      <div
        className="immersite"
        ref={refs.root}
        data-deck={deck.id}
        data-motion={motion}
        data-ready={ready || undefined}
      >
        <div className="immersite-probe" ref={refs.probe} aria-hidden />
        <SiteTrack site={site} />
        {presentationHref !== undefined && (
          <PresentationLink
            href={presentationHref + slideHref(routes, front.id, frontStep)}
          />
        )}
      </div>
    </SiteContext.Provider>
  );
}
