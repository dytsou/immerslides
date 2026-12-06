import { useContext, useMemo } from 'react';
import type { Locale } from '../messages.js';
import { format, messages } from '../messages.js';

import { I18nContext } from './helpers.js';
import type { Translator } from './types.js';

export function useI18n(): { locale: Locale; t: Translator } {
  const locale = useContext(I18nContext);
  return useMemo(
    () => ({
      locale,
      t: (key, values) => format(messages[locale][key], values),
    }),
    [locale],
  );
}
