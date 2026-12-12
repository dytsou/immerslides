import type { Locale } from 'immerslides';
import { resolveLocale } from './language';

/** `/` shows this view. `/slides/` and `/site/` always show their own view. */
export const defaultView: 'slides' | 'site' = 'slides';

/** Interface and content language, set by the page: Chinese at `/`, English under `en/`. Each view
    reads it once, at load (see language.ts). Slide text lives in `deck.tsx`. */
export const locale: Locale = resolveLocale();

/** The text for the current language. Chinese is the source; English is written beside it. */
export const tr = (zh: string, en: string): string =>
  locale === 'en' ? en : zh;

/** Channel that links the audience page (/slides/) to the presenter console (/presenter/). */
export const presenterChannel = 'immerslides-starter';
