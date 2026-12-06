import { I18nProvider } from '../../i18n/context/index.js';
import { SiteView } from './SiteView.js';
import type { SiteProps } from './types.js';

export function Site({ locale, ...props }: Readonly<SiteProps>) {
  return (
    <I18nProvider locale={locale}>
      <SiteView key={props.deck.id} {...props} />
    </I18nProvider>
  );
}

export type { SiteProps } from './types.js';
