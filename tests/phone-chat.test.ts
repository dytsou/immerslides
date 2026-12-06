import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DiscussionChat, PhoneChat } from '../phone/index.js';

const html = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element);
const bubbles = (markup: string) =>
  [...markup.matchAll(/class="line-bubble">([^<]*)</g)].map((m) => m[1]);

describe('PhoneChat', () => {
  const incoming = ['q1', 'q2', 'q3'];
  const outgoing = ['a1', 'a2'];

  it('shows the first N messages of each side, and no others', () => {
    const shown = bubbles(
      html(
        createElement(PhoneChat, {
          title: 't',
          incoming,
          outgoing,
          revealed: { incoming: 2, outgoing: 1 },
        }),
      ),
    );
    expect(shown).toEqual(['q1', 'q2', 'a1']);
  });

  it('shows the whole conversation when everything is revealed', () => {
    const shown = bubbles(
      html(
        createElement(PhoneChat, {
          title: 't',
          incoming,
          outgoing,
          revealed: { incoming: 3, outgoing: 2 },
        }),
      ),
    );
    expect(shown).toEqual(['q1', 'q2', 'q3', 'a1', 'a2']);
  });
});

describe('DiscussionChat', () => {
  const questions = ['q1', 'q2', 'q3'];
  const answers = ['a1', 'a2', 'a3'];
  const shownAt = (step: number) =>
    bubbles(
      html(
        createElement(DiscussionChat, { title: 't', questions, answers, step }),
      ),
    );

  it('shows the questions first, one per step', () => {
    expect(shownAt(0)).toEqual([]);
    expect(shownAt(1)).toEqual(['q1']);
    expect(shownAt(3)).toEqual(['q1', 'q2', 'q3']);
  });

  it('shows the answers after the questions, one per step', () => {
    expect(shownAt(4)).toEqual(['q1', 'q2', 'q3', 'a1']);
    expect(shownAt(6)).toEqual(['q1', 'q2', 'q3', 'a1', 'a2', 'a3']);
  });
});

/* The markup and phone.css must agree: every class the component writes is styled. */
describe('the chat markup and phone.css', () => {
  it('uses only class names that phone.css defines', () => {
    const css = readFileSync(
      new URL('../phone/phone.css', import.meta.url),
      'utf8',
    );
    const markup = html(
      createElement(DiscussionChat, {
        title: 't',
        questions: ['q'],
        answers: ['a'],
        step: 2,
      }),
    );
    const names = new Set(
      [...markup.matchAll(/class="([^"]+)"/g)]
        .flatMap((m) => m[1].split(' '))
        .filter(Boolean),
    );
    const unstyled = [...names].filter(
      (name) => !css.includes(`.${name}`) && !name.startsWith('kit-'),
    );
    expect(unstyled).toEqual([]);
  });
});
