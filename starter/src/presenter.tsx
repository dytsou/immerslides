import { PresenterConsole } from 'immerslides/presenter';
import { locale, presenterChannel } from './config';
import { deck } from './deck';
import { mount } from './mount';

/* The presenter console has its own route. It drives the audience page (/slides/) in another
   window of this browser. The starter has no sign-in: before you deploy, check that the visitor
   is the presenter (the package does not provide sign-in). */
mount(
  <PresenterConsole
    deck={deck}
    channel={presenterChannel}
    audienceHref="../slides/"
    locale={locale}
  />,
);
