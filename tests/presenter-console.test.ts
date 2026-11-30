import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { defineDeck } from '../src/index';
import { stepCue } from '../src/presenter-console/channel';
import { PresenterConsole } from '../src/presenter-console/index';

const deck = defineDeck({
  id: 'console-test',
  title: 'Console test',
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'intro', title: 'Intro', steps: 2 },
    { id: 'middle', title: 'Middle', steps: 1 },
    { id: 'end', title: 'End', steps: 3 },
  ],
  previews: [],
  RenderSlide: () => null,
});

describe('stepCue', () => {
  it('moves one step at a time, then to the next slide', () => {
    const start = { slideId: 'intro', step: 0 };
    const second = stepCue(deck, start, 1);
    expect(second).toEqual({ slideId: 'intro', step: 1 });
    expect(stepCue(deck, second, 1)).toEqual({ slideId: 'middle', step: 0 });
  });

  it('moves back into the previous slide at its last step', () => {
    expect(stepCue(deck, { slideId: 'middle', step: 0 }, -1)).toEqual({
      slideId: 'intro',
      step: 1,
    });
  });

  it('stays put at either end of the deck', () => {
    expect(stepCue(deck, { slideId: 'intro', step: 0 }, -1)).toEqual({
      slideId: 'intro',
      step: 0,
    });
    expect(stepCue(deck, { slideId: 'end', step: 2 }, 1)).toEqual({
      slideId: 'end',
      step: 2,
    });
  });

  it('keeps an unknown slide unchanged', () => {
    expect(stepCue(deck, { slideId: 'missing', step: 0 }, 1)).toEqual({
      slideId: 'missing',
      step: 0,
    });
  });
});

describe('PresenterConsole', () => {
  it('renders the deck title, the host controls, and the audience button when linked', () => {
    const html = renderToStaticMarkup(
      createElement(PresenterConsole, {
        deck,
        channel: 'console-test',
        audienceHref: '../slides/',
        header: createElement('span', null, 'HOST-CONTROLS'),
      }),
    );
    expect(html).toContain('Console test');
    expect(html).toContain('HOST-CONTROLS');
    expect(html).toContain('開啟觀眾視窗');
  });

  it('adds no sign-in or sign-out of its own, and hides the audience button without a href', () => {
    const html = renderToStaticMarkup(
      createElement(PresenterConsole, { deck, channel: 'console-test' }),
    );
    expect(html).not.toContain('開啟觀眾視窗');
    expect(html).not.toMatch(/logout|登出|sign/i);
  });

  it('renders in English when asked', () => {
    const html = renderToStaticMarkup(
      createElement(PresenterConsole, {
        deck,
        channel: 'console-test',
        audienceHref: '../slides/',
        locale: 'en',
      }),
    );
    expect(html).toContain('Open audience window');
  });
});
