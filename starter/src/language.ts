import type { Locale } from 'immerslides';

/* The language is the page. Each HTML entry sets `<html lang>`: the root pages are Chinese and the
   pages under `en/` are English. Reading it from the page, not from the URL, keeps this working
   wherever the deck is deployed. Each view reads it once, at load. */
export function resolveLocale(): Locale {
  return document.documentElement.lang === 'en' ? 'en' : 'zh-Hant';
}
