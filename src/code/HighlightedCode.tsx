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

function withOffsets<T extends { text: string }>(tokens: readonly T[]) {
  let offset = 0;
  return tokens.map((token) => {
    const entry = { offset, token };
    offset += token.text.length;
    return entry;
  });
}

export function HighlightedCode({
  children,
  language,
  focus,
  still = false,
}: Readonly<HighlightedCodeProps>) {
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
  const lines = useMemo(
    () => highlightLines(children, ready ? language : undefined),
    [children, language, ready],
  );
  if (focus) validateCodeRanges(focus, lines.length);
  const pre = useRef<HTMLPreElement>(null);
  const reducedMotion = useReducedMotion();
  const { t } = useI18n();
  useEffect(() => {
    const element = pre.current;
    const first = element?.querySelector<HTMLElement>('[data-focused="true"]');
    if (!element || !first) return;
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
      behavior: still || reducedMotion ? 'instant' : 'smooth',
    });
  }, [focus, still, reducedMotion, children]);
  useEffect(() => {
    const element = pre.current;
    if (!element) return;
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
  }, [lines]);
  return (
    <section aria-label={t('code.label')}>
      <pre
        className="immerslides-code-content"
        data-language={language}
        data-still={still || undefined}
        ref={pre}
      >
        <code>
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
          {lines.map((tokens, lineIndex) => {
            const number = lineIndex + 1;
            const focused = focus?.some(
              ([start, end]) => number >= start && number <= end,
            );
            return (
              <Fragment key={number}>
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
                {lineIndex < lines.length - 1 ? '\n' : null}
              </Fragment>
            );
          })}
        </code>
      </pre>
    </section>
  );
}
