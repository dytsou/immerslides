import { createPortal } from 'react-dom';
import { PresenterConsole } from './PresenterConsole.js';
import type { PresenterWindow } from './types.js';

export function PresenterPortal({ presenter }: { presenter: PresenterWindow }) {
  return createPortal(
    <PresenterConsole popup={presenter.window} />,
    presenter.container,
  );
}

export { usePresenter } from './usePresenter.js';
