import { Star } from 'lucide-react';
import { type RefObject, useEffect, useRef } from 'react';
import { useI18n } from '../i18n/context.js';
import { defaultLocale, messages } from '../i18n/messages.js';
import { SlidePreview } from './SlidePreview.js';
import type {
  DeckDefinition,
  SlideDefinition,
  SlideId,
  SlideNavigatorProps,
} from './types.js';

type SlideGroup = {
  id: string | null;
  title: string;
  slides: { slide: SlideDefinition; index: number }[];
};

type Marked = NonNullable<SlideNavigatorProps['markedSlides']>;
type NavigatorProps = Readonly<SlideNavigatorProps>;
type NavigatorContext = Pick<
  SlideNavigatorProps,
  | 'deck'
  | 'selectedId'
  | 'view'
  | 'filter'
  | 'markedSlides'
  | 'onSelect'
  | 'onToggleMark'
> & {
  selected: RefObject<HTMLButtonElement | null>;
  markedFilter: RefObject<HTMLButtonElement | null>;
};

export function groupSlides(
  deck: DeckDefinition,
  included?: ReadonlySet<SlideId>,
  ungroupedTitle = messages[defaultLocale]['navigator.ungrouped'],
): SlideGroup[] {
  const groups: SlideGroup[] = [];
  let chapterIndex = 0;
  for (const [index, slide] of deck.slides.entries()) {
    const chapter = deck.chapters?.[chapterIndex];
    if (chapter?.slideId === slide.id) {
      groups.push({ id: chapter.id, title: chapter.title, slides: [] });
      chapterIndex++;
    }
    if (!groups.length)
      groups.push({ id: null, title: ungroupedTitle, slides: [] });
    if (!included || included.has(slide.id))
      groups.at(-1)!.slides.push({ slide, index });
  }
  return groups.filter((group) => group.slides.length);
}

/* Keeps the selected page in view: opens its chapter and centers it in the list. */
function useScrollToSelected(
  selectedId: SlideId,
  view: NavigatorProps['view'],
  filter: NavigatorProps['filter'],
) {
  const selected = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const button = selected.current;
    const container = list.current;
    if (!container) return;
    if (!button) {
      container.scrollTo({ top: 0 });
      return;
    }
    const chapter = button.closest<HTMLDetailsElement>('details');
    if (chapter) chapter.open = true;
    const target = button.closest('li')!.getBoundingClientRect();
    const viewport = container.getBoundingClientRect();
    container.scrollTo({
      top:
        container.scrollTop +
        target.top -
        viewport.top -
        (container.clientHeight - target.height) / 2,
    });
  }, [selectedId, view, filter]);
  return { selected, list };
}

type MarkProps = {
  slide: SlideDefinition;
  index: number;
  marked: Marked;
  filter: NavigatorProps['filter'];
  markedFilter: RefObject<HTMLButtonElement | null>;
  onToggle: (id: SlideId) => void;
};

function MarkButton(props: MarkProps) {
  const { slide, index, marked, filter, markedFilter, onToggle } = props;
  const { t } = useI18n();
  const isMarked = marked.has(slide.id);
  return (
    <button
      type="button"
      className="navigator-mark"
      aria-pressed={isMarked}
      aria-label={
        isMarked
          ? t('navigator.unmark', { title: slide.title, page: index + 1 })
          : t('navigator.mark', { title: slide.title, page: index + 1 })
      }
      onClick={() => {
        if (filter === 'marked') markedFilter.current?.focus();
        onToggle(slide.id);
      }}
    >
      <Star
        size={18}
        aria-hidden="true"
        fill={isMarked ? 'currentColor' : 'none'}
      />
    </button>
  );
}

type EntryProps = {
  slide: SlideDefinition;
  index: number;
  context: NavigatorContext;
};

/* The button that selects a page: its number and its title. */
function EntryButton(props: EntryProps & { current: boolean }) {
  const { slide, index, current, context } = props;
  return (
    <button
      ref={current ? context.selected : undefined}
      type="button"
      data-target={slide.id}
      className={current ? 'selected' : undefined}
      aria-current={current ? 'page' : undefined}
      onClick={() => context.onSelect(slide.id)}
    >
      <span className="navigator-page">
        {String(index + 1).padStart(2, '0')}
      </span>
      <strong>{slide.title}</strong>
    </button>
  );
}

function SlideEntry(props: EntryProps) {
  const { slide, index, context } = props;
  const { deck, selectedId, view, markedSlides, onToggleMark } = context;
  const current = slide.id === selectedId;
  return (
    <li className={current ? 'selected' : undefined}>
      {view === 'thumbnails' && <SlidePreview deck={deck} slideId={slide.id} />}
      <EntryButton
        slide={slide}
        index={index}
        current={current}
        context={context}
      />
      {markedSlides && onToggleMark && (
        <MarkButton
          slide={slide}
          index={index}
          marked={markedSlides}
          filter={context.filter}
          markedFilter={context.markedFilter}
          onToggle={onToggleMark}
        />
      )}
    </li>
  );
}

function SlideList({
  group,
  context,
}: {
  group: SlideGroup;
  context: NavigatorContext;
}) {
  return (
    <ol
      className={`slide-list${group.id === null ? ' ungrouped' : ''}`}
      aria-label={group.title}
    >
      {group.slides.map(({ slide, index }) => (
        <SlideEntry
          key={slide.id}
          slide={slide}
          index={index}
          context={context}
        />
      ))}
    </ol>
  );
}

function GroupItem({
  group,
  context,
}: {
  group: SlideGroup;
  context: NavigatorContext;
}) {
  const { t } = useI18n();
  if (group.id === null) return <SlideList group={group} context={context} />;
  return (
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

/* The outline and thumbnails switch. */
function ViewChoices({
  view,
  onViewChange,
}: Pick<NavigatorProps, 'view' | 'onViewChange'>) {
  const { t } = useI18n();
  return (
    <fieldset className="navigator-view" aria-label={t('navigator.view')}>
      <button
        type="button"
        aria-pressed={view === 'outline'}
        onClick={() => onViewChange('outline')}
      >
        {t('navigator.outline')}
      </button>
      <button
        type="button"
        aria-pressed={view === 'thumbnails'}
        onClick={() => onViewChange('thumbnails')}
      >
        {t('navigator.thumbnails')}
      </button>
    </fieldset>
  );
}

/* The all and marked filter. */
function FilterChoices({
  filter,
  onFilterChange,
  markedFilter,
}: Pick<NavigatorProps, 'filter' | 'onFilterChange'> & {
  markedFilter: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useI18n();
  return (
    <fieldset className="navigator-view" aria-label={t('navigator.filter')}>
      <button
        type="button"
        aria-pressed={filter === 'all'}
        onClick={() => onFilterChange('all')}
      >
        {t('navigator.all')}
      </button>
      <button
        ref={markedFilter}
        type="button"
        aria-pressed={filter === 'marked'}
        onClick={() => onFilterChange('marked')}
      >
        {t('navigator.marked')}
      </button>
    </fieldset>
  );
}

function NavigatorToolbar(
  props: NavigatorProps & { markedFilter: RefObject<HTMLButtonElement | null> },
) {
  const {
    view,
    onViewChange,
    filter,
    onFilterChange,
    markedSlides,
    markedFilter,
  } = props;
  return (
    <div className="navigator-toolbar">
      <ViewChoices view={view} onViewChange={onViewChange} />
      {markedSlides && (
        <FilterChoices
          filter={filter}
          onFilterChange={onFilterChange}
          markedFilter={markedFilter}
        />
      )}
    </div>
  );
}

/* The groups, scroll refs, and shared context that the navigator's parts use. */
function useNavigatorModel(props: NavigatorProps) {
  const { t } = useI18n();
  const { selected, list } = useScrollToSelected(
    props.selectedId,
    props.view,
    props.filter,
  );
  const markedFilter = useRef<HTMLButtonElement>(null);
  const groups = groupSlides(
    props.deck,
    props.filter === 'marked' ? props.markedSlides : undefined,
    t('navigator.ungrouped'),
  );
  const context: NavigatorContext = { ...props, selected, markedFilter };
  return { t, groups, list, markedFilter, context };
}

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
