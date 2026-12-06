import type { ReactNode } from 'react';
import type { Locale } from '../messages.js';
import { I18nContext } from './helpers.js';
import { useProviderLocale } from './useProviderLocale.js';

/**
 * Sets the interface language for the player, presenter view, navigator, and
 * site. Without a `locale`, the nearest provider's language is used.
 */
export function I18nProvider({
  locale,
  children,
}: Readonly<{
  locale?: Locale;
  children?: ReactNode;
}>) {
  const value = useProviderLocale(locale);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export type { Translator } from './types.js';
export { useI18n } from './useI18n.js';
