import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { highlightLines } from '../highlighting.js';
import {
  isLanguageReady,
  requestLanguage,
  subscribeLanguages,
} from '../languages.js';

/* Plain text until the language is loaded, then the highlighted lines. */
export function useHighlightedLines(
  children: string,
  language: string | undefined,
) {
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
