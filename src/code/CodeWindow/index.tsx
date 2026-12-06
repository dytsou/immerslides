import type { CodeWindowProps } from './types.js';

export function CodeWindow({ filename, children }: Readonly<CodeWindowProps>) {
  return (
    <figure className="immerslides-code">
      {filename && <figcaption>{filename}</figcaption>}
      {children}
    </figure>
  );
}

export type { CodeWindowProps } from './types.js';
