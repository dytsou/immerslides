import type { ReactNode } from 'react';

export type IconButtonProps = {
  label: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  secondary?: boolean;
};
