import {
  type DeckDefinition,
  getSlideHref,
  type Locale,
  Player,
  Site,
  type SlideDefinition,
  type SlideId,
} from 'immerslides';
import { useMemo, useRef } from 'react';
import { hiddenChapters, visibleDeck } from './chapters.js';
import { useChapterFlags } from './client.js';
import { landingSlide } from './gate.js';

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

function useShownDeck(deck: DeckDefinition, options: GatedOptions) {
  const flags = useChapterFlags({
    endpoint: options.endpoint,
    channel: options.channel,
  });
  const shown = useMemo(
    () =>
      flags === null
        ? null
        : visibleDeck(deck, flags, { comingSoon: options.comingSoon }),
    [flags, deck, options.comingSoon],
  );
  return { shown, key: flags === null ? null : hiddenChapters(deck, flags) };
}

/* The deck that links resolve against: the full deck, plus the coming-soon slide when there is one,
   so a viewer on that page is still found by its URL while it is hidden. */
const routesOf = (
  full: DeckDefinition,
  comingSoon: SlideDefinition | undefined,
): DeckDefinition =>
  comingSoon ? { ...full, slides: [...full.slides, comingSoon] } : full;

const normalize = (value: string) => value.normalize('NFKC').toLowerCase();

/** The slide the URL's hash names, by the slugs of the routing deck. */
function slideInUrl(routes: DeckDefinition): SlideId | undefined {
  const match = /^#\/([^?]*)/.exec(location.hash);
  if (!match) return undefined;
  let slug: string;
  try {
    slug = normalize(decodeURIComponent(match[1]));
  } catch {
    return undefined;
  }
  return routes.slides.find(
    (slide) =>
      normalize(decodeURIComponent(getSlideHref(routes, slide.id).slice(2))) ===
      slug,
  )?.id;
}

/** Moves the URL onto a shown slide when the viewer's slide was hidden. Returns whether it moved. */
function followChange(
  shown: DeckDefinition,
  before: DeckDefinition | null,
  routes: DeckDefinition,
  comingSoonId: SlideId | undefined,
): boolean {
  const current = slideInUrl(routes);
  const shownIds = shown.slides.map((slide) => slide.id);
  const seen = new Set(before?.slides.map((slide) => slide.id));
  const opened = before
    ? shown.slides.find((slide) => !seen.has(slide.id))?.id
    : undefined;
  const target =
    landingSlide({
      current,
      shownIds,
      orderIds: routes.slides.map((slide) => slide.id),
      opened,
      comingSoonId,
    }) ??
    (current !== undefined && !shownIds.includes(current)
      ? shownIds[0]
      : undefined);
  if (target === undefined) return false;
  const url = new URL(location.href);
  url.hash = getSlideHref(shown, target);
  history.replaceState(history.state, '', url);
  return true;
}

/** The deck's player, with the hidden chapters left out. */
export function GatedPlayer({ deck, ...options }: GatedPlayerProps) {
  const { shown } = useShownDeck(deck, options);
  const generation = useRef(0);
  const previous = useRef<DeckDefinition | null>(null);
  if (shown === null) return null;
  const routes = routesOf(deck, options.comingSoon);
  /* Runs during render on purpose: the URL has to move before the player reads the new deck. */
  if (followChange(shown, previous.current, routes, options.comingSoon?.id)) {
    generation.current += 1;
  }
  previous.current = shown;
  return (
    <Player key={generation.current} deck={shown} locale={options.locale} />
  );
}

/** The deck's reading view, with the hidden chapters left out. It remounts when they change. */
export function GatedSite({
  deck,
  presentationHref,
  minScale,
  ...options
}: GatedSiteProps) {
  const { shown, key } = useShownDeck(deck, options);
  if (shown === null) return null;
  return (
    <Site
      key={key}
      deck={shown}
      presentationHref={presentationHref}
      locale={options.locale}
      minScale={minScale}
    />
  );
}
