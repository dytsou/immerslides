import { sourceDeck } from '../i18n/deck.js';
import type {
  DeckDefinition,
  PlaybackState,
  PlayerCue,
  SlideId,
} from './types.js';

type SlideTarget = Pick<PlaybackState, 'slideId' | 'step'>;
export type RouteDeck = Pick<DeckDefinition, 'slides' | 'chapters'>;
export type SlideRoutes = {
  slides: ReadonlyMap<SlideId, { slug: string; steps: number }>;
  targets: ReadonlyMap<string, SlideId>;
  pages: readonly SlideId[];
};

const normalizeSlug = (value: string) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-|-$/g, '');

type SlideTargets = Map<string, SlideId>;

function baseSlugOf(slide: { id: SlideId; title: string }): string {
  const base =
    normalizeSlug(slide.title) || normalizeSlug(String(slide.id)) || 'slide';
  return /^\d+$/.test(base) ? `slide-${base}` : base;
}

function claimExplicitSlug(
  targets: SlideTargets,
  value: string,
  id: SlideId,
): string {
  const slug = normalizeSlug(value);
  if (!slug) throw new Error('Slugs need at least one letter or number.');
  if (/^\d+$/.test(slug))
    throw new Error(
      'Numeric slugs are reserved for slide page numbers. Add a word to the slug.',
    );
  if (targets.has(slug) && targets.get(slug) !== id)
    throw new Error(`Duplicate slide or chapter slug: ${slug}`);
  targets.set(slug, id);
  return slug;
}

function defaultSlugOf(
  slide: { id: SlideId },
  base: string,
  counts: ReadonlyMap<string, number>,
  targets: SlideTargets,
): string {
  let slug =
    counts.get(base)! > 1 ||
    (targets.has(base) && targets.get(base) !== slide.id)
      ? `${base}-${normalizeSlug(String(slide.id)) || 'slide'}`
      : base;
  const idSuffix = Array.from(String(slide.id), (char) =>
    char.codePointAt(0)!.toString(16),
  ).join('-');
  while (targets.has(slug) && targets.get(slug) !== slide.id)
    slug += `-${idSuffix}`;
  return slug;
}

function addAliases(deck: RouteDeck, targets: SlideTargets): void {
  const aliases = new Map<string, Set<SlideId>>();
  const alias = (value: string, id: SlideId) => {
    const slug = normalizeSlug(value);
    if (!slug || /^\d+$/.test(slug)) return;
    const owners = aliases.get(slug) ?? new Set<SlideId>();
    owners.add(id);
    aliases.set(slug, owners);
  };
  for (const slide of deck.slides) {
    alias(slide.title, slide.id);
    alias(String(slide.id), slide.id);
  }
  for (const chapter of deck.chapters ?? []) {
    alias(chapter.title, chapter.slideId);
    alias(chapter.id, chapter.slideId);
  }
  for (const [slug, owners] of aliases)
    if (!targets.has(slug) && owners.size === 1)
      targets.set(slug, owners.values().next().value!);
}

export function createSlideRoutes(input: RouteDeck): SlideRoutes {
  // Slugs come from the authored titles, so every language shares the same links.
  const deck = sourceDeck(input);
  const slides = new Map<SlideId, { slug: string; steps: number }>();
  const targets: SlideTargets = new Map();
  const bases = deck.slides.map(baseSlugOf);
  const counts = new Map<string, number>();
  for (const base of bases) counts.set(base, (counts.get(base) ?? 0) + 1);
  for (const slide of deck.slides)
    if (slide.slug !== undefined)
      slides.set(slide.id, {
        slug: claimExplicitSlug(targets, slide.slug, slide.id),
        steps: slide.steps,
      });
  for (const chapter of deck.chapters ?? [])
    if (chapter.slug !== undefined)
      claimExplicitSlug(targets, chapter.slug, chapter.slideId);

  const defaults = deck.slides
    .map((slide, index) => ({ slide, base: bases[index] }))
    .filter(({ slide }) => slide.slug === undefined)
    .sort((a, b) => (String(a.slide.id) < String(b.slide.id) ? -1 : 1));
  for (const { slide, base } of defaults) {
    const slug = defaultSlugOf(slide, base, counts, targets);
    targets.set(slug, slide.id);
    slides.set(slide.id, { slug, steps: slide.steps });
  }

  addAliases(deck, targets);
  return { slides, targets, pages: deck.slides.map((slide) => slide.id) };
}

function slideIdForPage(
  routes: SlideRoutes,
  page: number,
): SlideId | undefined {
  return Number.isSafeInteger(page) && page > 0
    ? routes.pages[page - 1]
    : undefined;
}

export function parseSlideHash(
  routes: SlideRoutes,
  hash: string,
): SlideTarget | null {
  if (!hash.startsWith('#/')) return null;
  const separator = hash.indexOf('?');
  let token: string;
  try {
    token = decodeURIComponent(
      hash.slice(2, separator < 0 ? undefined : separator),
    )
      .normalize('NFKC')
      .trim();
  } catch {
    return null;
  }
  const numeric = /^\d+$/.test(token);
  const page = Number(token);
  const slideId = numeric
    ? slideIdForPage(routes, page)
    : routes.targets.get(normalizeSlug(token));
  if (slideId === undefined) return null;
  const values = new URLSearchParams(
    separator < 0 ? '' : hash.slice(separator + 1),
  ).getAll('step');
  const value =
    values.length === 1 && /^\d+$/.test(values[0]) ? Number(values[0]) : 1;
  const step = Number.isSafeInteger(value)
    ? Math.max(0, Math.min(routes.slides.get(slideId)!.steps - 1, value - 1))
    : 0;
  return { slideId, step };
}

export function slideHref(routes: SlideRoutes, id: SlideId, step = 0): string {
  const slide = routes.slides.get(id);
  if (!slide) throw new Error(`Unknown slide: ${id}`);
  if (!Number.isSafeInteger(step) || step < 0)
    throw new Error('Slide link steps must be nonnegative integers.');
  const bounded = Math.min(slide.steps - 1, step);
  const query = bounded > 0 ? `?step=${bounded + 1}` : '';
  return `#/${encodeURIComponent(slide.slug)}${query}`;
}

export function getSlideHref(deck: RouteDeck, id: SlideId, step = 0): string {
  return slideHref(createSlideRoutes(deck), id, step);
}

/** The cue a URL hash names in this deck, or undefined when it names no slide. Starts a controlled
    player from an address: a page opened from a link or a reload shows the slide the link names. */
export function cueFromHash(
  deck: RouteDeck,
  hash: string,
): PlayerCue | undefined {
  const target = parseSlideHash(createSlideRoutes(deck), hash);
  return target ? { slideId: target.slideId, step: target.step } : undefined;
}
