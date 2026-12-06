import { SiteFrame } from './SiteFrame.js';
import type { SiteProps } from './types.js';
import { useSiteView } from './useSiteView.js';

export function SiteView(props: Readonly<Omit<SiteProps, 'locale'>>) {
  const site = useSiteView(props);
  return <SiteFrame site={site} presentationHref={props.presentationHref} />;
}
