import { useI18n } from '../../i18n/context/index.js';

export function PresentationLink({ href }: Readonly<{ href: string }>) {
  const { t } = useI18n();
  return (
    <a className="immersite-presentation" href={href}>
      {t('site.present')}
    </a>
  );
}
