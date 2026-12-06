import { BackIcon } from './BackIcon.js';
import { MenuIcon } from './MenuIcon.js';

import { NoteIcon } from './NoteIcon.js';
import { SearchIcon } from './SearchIcon.js';

export function LineHead({ title }: Readonly<{ title: string }>) {
  return (
    <div className="line-head">
      <BackIcon />
      <span className="line-title">{title}</span>
      <span className="line-icons" aria-hidden="true">
        <SearchIcon />
        <NoteIcon />
        <MenuIcon />
      </span>
    </div>
  );
}
