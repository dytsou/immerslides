import { useContext } from 'react';
import { isLocale, type Locale } from '../messages.js';
import { I18nContext } from './helpers.js';

/* The language a provider gives its children: its own, or the nearest provider's. */
export function useProviderLocale(locale: Locale | undefined): Locale {
  const inherited = useContext(I18nContext);
  return isLocale(locale) ? locale : inherited;
}
