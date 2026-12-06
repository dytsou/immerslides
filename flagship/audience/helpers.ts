import type { DeckDefinition, SlideDefinition, SlideId } from 'immerslides';

import { getSlideHref } from 'immerslides';

import { landingSlide } from '../gate.js';

/* The deck that links resolve against: the full deck, plus the coming-soon slide when there is one,
   so a viewer on that page is still found by its URL while it is hidden. */
export const routesOf = (
  full: DeckDefinition,
  comingSoon: SlideDefinition | undefined,
): DeckDefinition =>
  comingSoon ? { ...full, slides: [...full.slides, comingSoon] } : full;

export const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase();

/** The slide the URL's hash names, by the slugs of the routing deck. */
export function slideInUrl(routes: DeckDefinition): SlideId | undefined {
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
export function followChange(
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
