import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useI18n } from '../i18n/context.js';
import { useReducedMotion } from '../presentation/useReducedMotion.js';
import {
  type CodeLineRange,
  highlightLines,
  validateCodeRanges,
} from './highlighting.js';
import {
  isLanguageReady,
  requestLanguage,
  subscribeLanguages,
} from './languages.js';

export type { CodeLineRange } from './highlighting.js';
export { preloadCodeLanguages } from './languages.js';
export type HighlightedCodeProps = {
  children: string;
  language?: string;
  focus?: readonly CodeLineRange[];
  still?: boolean;
};

type Lines = ReturnType<typeof highlightLines>;
type Line = Lines[number];

function withOffsets<T extends { text: string }>(tokens: readonly T[]) {
  let offset = 0;
  return tokens.map((token) => {
    const entry = { offset, token };
    offset += token.text.length;
    return entry;
  });
}

/* Plain text until the language is loaded, then the highlighted lines. */
function useHighlightedLines(children: string, language: string | undefined) {
  // Plain text until the language is loaded; the same text and layout either way.
  // Server rendering uses the languages preloaded in that process. For hydration to match,
  // preload the same languages on the client before hydrating.
  const ready = useSyncExternalStore(
    subscribeLanguages,
    () => isLanguageReady(language),
    () => isLanguageReady(language),
  );
  useEffect(() => {
    requestLanguage(language);
  }, [language]);
  return useMemo(
    () => highlightLines(children, ready ? language : undefined),
    [children, language, ready],
  );
}

/* Scrolls the focused lines to the middle of the code block. */
function scrollFocusIntoView(
  element: HTMLPreElement,
  focus: readonly CodeLineRange[] | undefined,
  instant: boolean,
) {
  const first = element.querySelector<HTMLElement>('[data-focused="true"]');
  if (!first) return;
  const top =
    first.offsetTop + Number.parseFloat(getComputedStyle(element).paddingTop);
  const end = Math.max(...focus!.map(([, end]) => end));
  const last = element.querySelector<HTMLElement>(`[data-line="${end}"]`)!;
  const height = last.offsetTop + last.offsetHeight - first.offsetTop;
  const scrollTop = Math.max(
    0,
    top - Math.max(0, (element.clientHeight - height) / 2),
  );
  element.scrollTo({
    top: scrollTop,
    behavior: instant ? 'instant' : 'smooth',
  });
}

/* Makes the block keyboard-scrollable only while it overflows, and keeps that current as it resizes. */
function observeOverflow(element: HTMLPreElement) {
  const sync = () => {
    const overflows =
      element.scrollHeight > element.clientHeight ||
      element.scrollWidth > element.clientWidth;
    if (overflows) element.tabIndex = 0;
    else element.removeAttribute('tabindex');
  };
  sync();
  if (typeof ResizeObserver === 'undefined') return;
  const observer = new ResizeObserver(sync);
  observer.observe(element);
  return () => observer.disconnect();
}

/* The block's ref, with the effects that scroll to the focus and track overflow. */
function useCodeScroll(
  focus: readonly CodeLineRange[] | undefined,
  still: boolean,
  children: string,
  lines: Lines,
) {
  const pre = useRef<HTMLPreElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const element = pre.current;
    if (element) scrollFocusIntoView(element, focus, still || reducedMotion);
  }, [focus, still, reducedMotion, children]);
  useEffect(() => {
    const element = pre.current;
    return element ? observeOverflow(element) : undefined;
  }, [lines]);
  return pre;
}

function FocusBands({
  focus,
}: {
  focus: readonly CodeLineRange[] | undefined;
}) {
  return (
    <>
      {focus?.map(([start, end]) => (
        <span
          key={`${start}-${end}`}
          className="immerslides-code-focus"
          aria-hidden
          style={{
            transform: `translateY(${(start - 1) * 1.6}em)`,
            height: `${(end - start + 1) * 1.6}em`,
          }}
        />
      ))}
    </>
  );
}

function CodeLine({
  number,
  tokens,
  focused,
  newline,
}: {
  number: number;
  tokens: Line;
  focused: boolean | undefined;
  newline: boolean;
}) {
  return (
    <Fragment>
      <span
        className="immerslides-code-line"
        data-line={number}
        data-focused={focused}
      >
        {withOffsets(tokens).map(({ offset, token }) => (
          <span key={offset} className={token.className}>
            {token.text}
          </span>
        ))}
      </span>
      {newline ? '\n' : null}
    </Fragment>
  );
}

function CodeLines({
  lines,
  focus,
}: {
  lines: Lines;
  focus: readonly CodeLineRange[] | undefined;
}) {
  return (
    <>
      <FocusBands focus={focus} />
      {lines.map((tokens, lineIndex) => {
        const number = lineIndex + 1;
        const focused = focus?.some(
          ([start, end]) => number >= start && number <= end,
        );
        return (
          <CodeLine
            key={number}
            number={number}
            tokens={tokens}
            focused={focused}
            newline={lineIndex < lines.length - 1}
          />
        );
      })}
    </>
  );
}

export function HighlightedCode({
  children,
  language,
  focus,
  still = false,
}: Readonly<HighlightedCodeProps>) {
  const lines = useHighlightedLines(children, language);
  if (focus) validateCodeRanges(focus, lines.length);
  const pre = useCodeScroll(focus, still, children, lines);
  const { t } = useI18n();
  return (
    <section aria-label={t('code.label')}>
      <pre
        className="immerslides-code-content"
        data-language={language}
        data-still={still || undefined}
        ref={pre}
      >
        <code>
          <CodeLines lines={lines} focus={focus} />
        </code>
      </pre>
    </section>
  );
}
