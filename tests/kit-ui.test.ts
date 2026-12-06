import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Arrow,
  Caption,
  Card,
  dim,
  Ext,
  Flow,
  Node,
  Reveal,
  Roll,
  Tag,
} from '../kit/index.js';

const html = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element);

describe('Reveal', () => {
  it('renders nothing before its step, and its children after', () => {
    expect(
      html(createElement(Reveal, { show: false, children: 'answer' })),
    ).toBe('');
    expect(
      html(createElement(Reveal, { show: true, children: 'answer' })),
    ).toBe('answer');
  });
});

describe('dim', () => {
  it('adds a class only while the content is hidden', () => {
    expect(dim(false)).toBe('');
    expect(dim(true)).not.toBe('');
  });
});

describe('Node and Card', () => {
  it('shows the title in bold and the sub-line only when one is given', () => {
    expect(html(createElement(Node, { title: 'Gate' }))).toContain(
      '<b>Gate</b>',
    );
    expect(html(createElement(Node, { title: 'Gate' }))).not.toContain(
      '<span>',
    );
    expect(html(createElement(Node, { title: 'Gate', sub: 'rule' }))).toContain(
      '<span>rule</span>',
    );
  });

  it('makes the title a heading only when one is given', () => {
    expect(
      html(createElement(Card, { title: 'Plan', children: 'body' })),
    ).toContain('<h3>Plan</h3>');
    expect(html(createElement(Card, { children: 'body' }))).not.toContain(
      '<h3>',
    );
  });
});

describe('Ext', () => {
  it('opens the link in a new tab without leaking the opener', () => {
    const markup = html(
      createElement(Ext, { href: 'https://example.com', children: 'docs' }),
    );
    expect(markup).toContain('href="https://example.com"');
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer"');
  });
});

describe('Flow', () => {
  it('lays its children out vertically only when asked to', () => {
    expect(
      html(createElement(Flow, { vertical: true, children: 'x' })),
    ).toContain('is-vertical');
    expect(html(createElement(Flow, { children: 'x' }))).not.toContain(
      'is-vertical',
    );
  });
});

describe('Tag, Caption, and Roll', () => {
  it('renders their children as text', () => {
    expect(html(createElement(Tag, { children: 'SDLC' }))).toContain('>SDLC<');
    expect(html(createElement(Caption, { children: 'a note' }))).toContain(
      '>a note<',
    );
  });

  it('shows the current content and no old content before the first change', () => {
    const markup = html(createElement(Roll, { rollKey: 1, children: 'first' }));
    expect(markup).toContain('first');
    expect(markup).not.toContain('roll-out');
  });
});

/* The markup and kit.css must agree: every class a component writes is styled. */
describe('the kit markup and kit.css', () => {
  it('uses only class names that kit.css defines', () => {
    const css = readFileSync(
      new URL('../kit/kit.css', import.meta.url),
      'utf8',
    );
    const markup = [
      html(createElement(Node, { title: 'a', sub: 'b', tone: 'blue' })),
      html(createElement(Card, { title: 'c', tone: 'red', children: 'd' })),
      html(createElement(Flow, { vertical: true, children: 'e' })),
      html(createElement(Tag, { children: 'f' })),
      html(createElement(Caption, { children: 'g' })),
      html(createElement(Ext, { href: 'https://example.com', children: 'h' })),
      html(createElement(Roll, { rollKey: 1, children: 'i' })),
      html(createElement(Arrow, {})),
    ].join('');
    const names = new Set(
      [...markup.matchAll(/class="([^"]+)"/g)]
        .flatMap((m) => m[1].split(' '))
        .filter(Boolean),
    );
    const unstyled = [...names].filter((name) => !css.includes(`.${name}`));
    expect(unstyled).toEqual([]);
  });
});
