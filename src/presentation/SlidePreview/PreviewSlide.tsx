import { useI18n } from '../../i18n/context/index.js';
import { SiteContext } from '../../site/context.js';
import { inertActions } from '../inertActions.js';
import type { DeckDefinition, SlideDefinition } from '../types.js';

/* The slide itself, rendered once with the viewer's locale and no motion. */
export function PreviewSlide({
  deck,
  slide,
  step,
}: Readonly<{
  deck: DeckDefinition;
  slide: SlideDefinition;
  step: number;
}>) {
  const { locale } = useI18n();
  return (
    <SiteContext.Provider value={null}>
      <deck.RenderSlide
        slide={slide}
        step={step}
        mode="preview"
        still
        active={false}
        reducedMotion
        locale={locale}
        actions={inertActions}
      />
    </SiteContext.Provider>
  );
}
