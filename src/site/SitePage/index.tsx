import { memo } from 'react';
import { useI18n } from '../../i18n/context/index.js';
import { PageSection } from './PageSection.js';
import type { SitePageProps } from './types.js';
import { usePageFit } from './usePageFit.js';

/* One page of the site: the slide, scaled to fit the viewport and placed on the track. */
export const SitePage = memo(function SitePage(props: SitePageProps) {
  const slide = props.deck.slides[props.index];
  const { locale } = useI18n();
  const { stage, canvas } = usePageFit(props);
  return (
    <PageSection
      {...props}
      slide={slide}
      locale={locale}
      stage={stage}
      canvas={canvas}
    />
  );
});
