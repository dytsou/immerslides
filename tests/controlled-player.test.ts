import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { defineDeck } from '../src/presentation/define.js';
import { Player } from '../src/presentation/Player/index.js';
import { cueFromHash, getSlideHref } from '../src/presentation/routing.js';
import { cueState } from '../src/presentation/state.js';
import type { DeckDefinition } from '../src/presentation/types.js';

const deck: DeckDefinition = defineDeck({
  id: 'controlled',
  title: 'Controlled',
  version: 1,
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'a', title: 'Alpha', steps: 1 },
    { id: 'b', title: 'Beta', steps: 3 },
  ],
  previews: [{ slideId: 'a' }],
  RenderSlide: ({ slide, step }) =>
    createElement('p', null, `${slide.title} step ${step}`),
});

describe('cueState', () => {
  it('shows the cue as it is when it names a slide and a step the deck has', () => {
    expect(cueState(deck, { slideId: 'b', step: 2 })).toMatchObject({
      slideId: 'b',
      step: 2,
    });
  });

  it('falls back to the first slide for a slide the deck does not have', () => {
    expect(cueState(deck, { slideId: 'missing', step: 1 })).toMatchObject({
      slideId: 'a',
      step: 0,
    });
  });

  it("brings a step out of range into the slide's steps", () => {
    expect(cueState(deck, { slideId: 'b', step: 9 })).toMatchObject({
      slideId: 'b',
      step: 2,
    });
    expect(cueState(deck, { slideId: 'b', step: -4 })).toMatchObject({
      slideId: 'b',
      step: 0,
    });
    expect(cueState(deck, { slideId: 'b', step: 1.5 })).toMatchObject({
      slideId: 'b',
      step: 0,
    });
  });
});

describe('cueFromHash', () => {
  it('reads back the address that getSlideHref writes for a cue', () => {
    const href = getSlideHref(deck, 'b', 2);
    expect(cueFromHash(deck, href)).toEqual({ slideId: 'b', step: 2 });
  });

  it('returns nothing for an address that names no slide', () => {
    expect(cueFromHash(deck, '')).toBeUndefined();
    expect(cueFromHash(deck, '#/no-such-slide')).toBeUndefined();
  });
});

describe('a controlled Player', () => {
  it('renders the slide and step of its cue, not the first slide', () => {
    const markup = renderToStaticMarkup(
      createElement(Player, { deck, cue: { slideId: 'b', step: 1 } }),
    );
    expect(markup).toContain('Beta step 1');
    expect(markup).not.toContain('Alpha step 0');
  });
});
