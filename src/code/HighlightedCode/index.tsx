import { useI18n } from '../../i18n/context/index.js';
import { CodeLines } from './CodeLines.js';
import type { HighlightedCodeProps } from './types.js';
import { useCheckedLines } from './useCheckedLines.js';
import { useCodeScroll } from './useCodeScroll.js';

export type { CodeLineRange } from '../highlighting.js';
export { preloadCodeLanguages } from '../languages.js';
export function HighlightedCode({
  children,
  language,
  focus,
  still = false,
}: Readonly<HighlightedCodeProps>) {
  const lines = useCheckedLines(children, language, focus);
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

export type { HighlightedCodeProps } from './types.js';
