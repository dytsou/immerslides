import { useI18n } from '../../i18n/context/index.js';
import { SlideList } from './SlideList.js';
import type { NavigatorContext, SlideGroup } from './types.js';

export function GroupItem({
  group,
  context,
}: {
  group: SlideGroup;
  context: NavigatorContext;
}) {
  const { t } = useI18n();
  return group.id === null ? (
    <SlideList group={group} context={context} />
  ) : (
    <details className="navigator-group" open>
      <summary className="navigator-summary">
        <span>{group.title}</span>
        <span className="navigator-count">
          {t('navigator.count', { count: group.slides.length })}
        </span>
      </summary>
      <SlideList group={group} context={context} />
    </details>
  );
}
