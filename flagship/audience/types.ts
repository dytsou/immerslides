import type { DeckDefinition, Locale, SlideDefinition } from 'immerslides';

/* ───────── Gated audience pages ─────────
   The audience's deck, with the chapters that are switched off removed. A page renders nothing
   until the first answer on its chapter flags (so a hidden chapter never flashes), then renders the
   deck, and moves the viewer off a slide that was just hidden. The player remounts when the page
   moves, because it cannot render a deck without the slide it stands on.

   Follow mode (the presenter's slide) is durable-objects' PresenterFollow; wrap these pages in it. */

export type GatedOptions = {
  /** The chapter API's URL, from chapterFlagsEndpoint. */
  endpoint: string;
  /** The console's channel, for announced switches. Omit it when there is no console. */
  channel?: string;
  /** Shown as the last slide while the deck's last slide is hidden. Its RenderSlide is yours. */
  comingSoon?: SlideDefinition;
  locale?: Locale;
};

export type GatedPlayerProps = GatedOptions & { deck: DeckDefinition };

export type GatedSiteProps = GatedOptions & {
  deck: DeckDefinition;
  presentationHref: string;
  /** The smallest scale a slide shrinks to on a narrow screen. Default: the site's own default. */
  minScale?: number;
};
