import type { SlideId } from 'immerslides';

/* ───────── Where the audience lands after a chapter change ─────────
   When a chapter opens or closes under the viewer, the page moves to a slide that is still shown.
   This is the rule, as a pure function of what the viewer was on. The page applies it (audience.tsx).

   - On the coming-soon page, when a slide has just opened, go to that slide.
   - On a slide that was just hidden, go to the nearest earlier shown slide, or the nearest later
     one when none is earlier.
   - Otherwise stay where you are: return undefined. */

export type LandingInput = {
  /** The slide the viewer is on, or undefined when the URL names no known slide. */
  current: SlideId | undefined;
  /** The slides shown now, in deck order (the coming-soon slide included when it is shown). */
  shownIds: readonly SlideId[];
  /** Every slide in deck order, the coming-soon slide last when it can appear. */
  orderIds: readonly SlideId[];
  /** The first slide that appeared with this change, if any. */
  opened: SlideId | undefined;
  /** The coming-soon slide's ID, when the deck has one. */
  comingSoonId: SlideId | undefined;
};

export function landingSlide(input: LandingInput): SlideId | undefined {
  const { current, shownIds, orderIds, opened, comingSoonId } = input;
  if (current === undefined) return undefined;
  if (
    current === comingSoonId &&
    opened !== undefined &&
    opened !== comingSoonId
  ) {
    return opened;
  }
  if (shownIds.includes(current)) return undefined;
  const at = orderIds.indexOf(current);
  if (at < 0) return undefined;
  const earlier = orderIds
    .slice(0, at)
    .reverse()
    .find((id) => shownIds.includes(id));
  if (earlier !== undefined) return earlier;
  return orderIds.slice(at + 1).find((id) => shownIds.includes(id));
}
