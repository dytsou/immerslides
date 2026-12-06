import { createContext } from 'react';

import type { Locale } from '../messages.js';

import { defaultLocale } from '../messages.js';

export const I18nContext = createContext<Locale>(defaultLocale);
