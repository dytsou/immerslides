import { Home } from 'lucide-react';
import { useI18n } from '../../i18n/context/index.js';

/* Home, the navigator, and the divider after them. */
/* A link back to the home page. */
export function HomeLink({ href }: Readonly<{ href: string }>) {
  const { t } = useI18n();
  return (
    <a
      href={href}
      className="icon-button"
      aria-label={t('toolbar.home')}
      title={t('toolbar.home')}
    >
      <Home size={20} />
    </a>
  );
}
