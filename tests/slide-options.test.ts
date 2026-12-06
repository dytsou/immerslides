import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { defineDeck, SlideFrame } from '../src/index';
import { ChapterRail } from '../src/slides/ChapterRail/index.js';

const deck = defineDeck({
  id: 'options-test',
  title: 'Options test',
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'speaker', title: 'Speaker', steps: 1 },
    { id: 'chapter-a', title: 'Chapter A page', steps: 1 },
    { id: 'slide-a', title: 'Slide A', steps: 1 },
  ],
  chapters: [
    { id: 'speaker', title: 'Speaker', slideId: 'speaker', numbered: false },
    { id: 'a', title: 'Chapter A', slideId: 'chapter-a' },
    { id: 'b', title: 'Chapter B', slideId: 'slide-a' },
  ],
  previews: [],
  RenderSlide: () => null,
});

const slide = deck.slides[2];
const frame = (
  extra: {
    header?: boolean;
    footer?: string | false;
    layout?: 'content' | 'cover' | 'ending' | 'image';
  } = {},
) =>
  renderToStaticMarkup(
    createElement(SlideFrame, {
      deck,
      slide,
      ...extra,
      children: createElement('p', null, 'BODY'),
    }),
  );

describe('SlideFrame options', () => {
  it('shows the heading and footer by default on a content page', () => {
    const html = frame();
    expect(html).toContain('immerslides-heading');
    expect(html).toContain('immerslides-footer');
    expect(html).toContain('with-rail');
  });

  it('hides the heading with header={false}', () => {
    expect(frame({ header: false })).not.toContain('immerslides-heading');
    expect(frame({ header: false })).toContain('immerslides-footer');
  });

  it('hides the footer with footer={false}', () => {
    const html = frame({ footer: false });
    expect(html).not.toContain('immerslides-footer');
    expect(html).toContain('immerslides-heading');
  });

  it('renders the image layout as a bare full-slide block', () => {
    const html = frame({ layout: 'image' });
    expect(html).toContain('immerslides-slide image');
    expect(html).not.toContain('immerslides-heading');
    expect(html).not.toContain('immerslides-footer');
    expect(html).not.toContain('immerslides-rail');
    expect(html).toContain('BODY');
  });
});

describe('ChapterRail numbering', () => {
  it('leaves unnumbered entries bare and counts only the numbered ones', () => {
    const html = renderToStaticMarkup(
      createElement(ChapterRail, { deck, slide }),
    );
    expect(html).toContain('Speaker');
    // Chapter A is the first numbered entry, so it is 01, and Chapter B is 02.
    expect(html).toContain('<span>01</span><b>Chapter A</b>');
    expect(html).toContain('<span>02</span><b>Chapter B</b>');
    // The unnumbered entry has no number span before its title.
    expect(html).toMatch(/<b>Speaker<\/b>/);
    expect(html).not.toMatch(/<span>00<\/span>/);
  });
});
