import { describe, expect, it } from 'vitest';
import { type LandingInput, landingSlide } from '../flagship/gate.js';

/* A deck of a title, two chapters, and the coming-soon page last. */
const order = ['title', 'a1', 'a2', 'b1', 'b2', 'coming-soon'];
const base: LandingInput = {
  current: undefined,
  shownIds: order,
  orderIds: order,
  opened: undefined,
  comingSoonId: 'coming-soon',
};

describe('landingSlide', () => {
  it("stays put while the viewer's slide is still shown", () => {
    expect(landingSlide({ ...base, current: 'a2' })).toBeUndefined();
  });

  it('moves a viewer off a hidden slide to the nearest earlier shown slide', () => {
    const shownIds = order.filter((id) => !['b1', 'b2'].includes(id));
    expect(landingSlide({ ...base, current: 'b1', shownIds })).toBe('a2');
  });

  it('moves to the nearest later slide when nothing earlier is shown', () => {
    const shownIds = ['b1', 'b2', 'coming-soon'];
    expect(landingSlide({ ...base, current: 'a1', shownIds })).toBe('b1');
  });

  it('takes a viewer on the coming-soon page to the slide that has just opened', () => {
    expect(
      landingSlide({ ...base, current: 'coming-soon', opened: 'b1' }),
    ).toBe('b1');
  });

  it('keeps a viewer on the coming-soon page when nothing has opened', () => {
    expect(
      landingSlide({ ...base, current: 'coming-soon', opened: undefined }),
    ).toBeUndefined();
  });

  it('does nothing for a URL that names no slide', () => {
    expect(landingSlide({ ...base, current: undefined })).toBeUndefined();
    expect(
      landingSlide({ ...base, current: 'no-such-slide', shownIds: ['title'] }),
    ).toBeUndefined();
  });
});
