import type { RefObject } from 'react';
import { FilterChoices } from './FilterChoices.js';
import type { NavigatorProps } from './types.js';
import { ViewChoices } from './ViewChoices.js';

export function NavigatorToolbar(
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
