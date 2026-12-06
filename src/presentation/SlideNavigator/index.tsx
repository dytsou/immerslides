import { GroupItem } from './GroupItem.js';
import { NavigatorToolbar } from './NavigatorToolbar.js';
import type { NavigatorProps } from './types.js';
import { useNavigatorModel } from './useNavigatorModel.js';

export function SlideNavigator(props: NavigatorProps) {
  const { view, filter } = props;
  const { t, groups, list, markedFilter, context } = useNavigatorModel(props);
  return (
    <nav
      className="slide-navigator"
      data-view={view}
      data-filter={filter}
      aria-label={t('navigator.label')}
    >
      <NavigatorToolbar {...props} markedFilter={markedFilter} />
      <ol
        ref={list}
        className="navigator-groups"
        aria-label={t('navigator.list')}
      >
        {groups.map((group) => (
          <li key={group.id === null ? 'unassigned' : `chapter:${group.id}`}>
            <GroupItem group={group} context={context} />
          </li>
        ))}
      </ol>
      {!groups.length && (
        <output className="navigator-empty">{t('navigator.empty')}</output>
      )}
    </nav>
  );
}

export { groupSlides } from './helpers.js';
