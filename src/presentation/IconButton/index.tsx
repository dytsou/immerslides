import type { IconButtonProps } from './types.js';

export function IconButton({
  label,
  children,
  onClick,
  disabled,
  secondary = false,
}: Readonly<IconButtonProps>) {
  return (
    <button
      type="button"
      className="icon-button"
      data-secondary={secondary || undefined}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
