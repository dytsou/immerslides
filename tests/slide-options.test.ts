import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { defineDeck, SlideFrame } from '../src/index';
import type { DeckDefinition } from '../src/presentation/types.js';
import { SiteContext } from '../src/site/context.js';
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

/* Renders the frame inside the reading view (SiteContext set) or the slide player (no context). */
const withPageNumber = (
  pageNumber?: DeckDefinition['pageNumber'],
  view: 'site' | 'slide' = 'slide',
) => {
  const frame = createElement(SlideFrame, {
    deck: { ...deck, pageNumber },
    slide,
    children: createElement('p', null, 'BODY'),
  });
  return renderToStaticMarkup(
    view === 'site'
      ? createElement(SiteContext.Provider, { value: 'animated' }, frame)
      : frame,
  );
};

describe('page number option', () => {
  it('shows the number everywhere in the slide player by default', () => {
    expect(withPageNumber()).toContain(
      '<span class="immerslides-page-number">3 / 3</span>',
    );
  });

  it('hides the number on phones in the reading view by default', () => {
    expect(withPageNumber(undefined, 'site')).toContain(
      '<span class="immerslides-page-number" data-phone-hidden="">3 / 3</span>',
    );
  });

  it('shows the number on phones in the reading view when site.phone is true', () => {
    expect(withPageNumber({ site: { phone: true } }, 'site')).toContain(
      '<span class="immerslides-page-number">3 / 3</span>',
    );
  });

  it('hides the number on phones in the slide player when slide.phone is false', () => {
    expect(withPageNumber({ slide: { phone: false } })).toContain(
      '<span class="immerslides-page-number" data-phone-hidden="">3 / 3</span>',
    );
  });

  it('hides the number on desktop in the reading view when site.desktop is false', () => {
    expect(
      withPageNumber({ site: { desktop: false, phone: true } }, 'site'),
    ).toContain(
      '<span class="immerslides-page-number" data-desktop-hidden="">3 / 3</span>',
    );
  });

  it('leaves the other view at its defaults', () => {
    expect(withPageNumber({ site: { desktop: false } })).toContain(
      '<span class="immerslides-page-number">3 / 3</span>',
    );
  });

  it('removes the number in a view when both of its screens are false', () => {
    const html = withPageNumber({ slide: { desktop: false, phone: false } });
    expect(html).not.toContain('immerslides-page-number');
    expect(html).toContain('immerslides-footer');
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
