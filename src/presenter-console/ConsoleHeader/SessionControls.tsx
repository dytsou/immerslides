import { useI18n } from '../../i18n/context/index.js';
import type { HeaderProps } from './types.js';

/* The audience button, and any controls the page adds (such as a sign-out form). */
export function SessionControls(
  props: Pick<HeaderProps, 'audienceHref' | 'onOpenAudience' | 'header'>,
) {
  const { audienceHref, onOpenAudience, header } = props;
  const { t } = useI18n();
  return (
    <div className="presenter-session">
      {audienceHref && (
        <button
          type="button"
          className="presenter-button"
          onClick={onOpenAudience}
        >
          {t('console.openAudience')}
        </button>
      )}
      {header}
    </div>
  );
}
