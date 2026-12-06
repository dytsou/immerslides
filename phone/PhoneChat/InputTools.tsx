import { stroke } from './helpers.js';

/* The bar's left tools: plus, stickers, and photo. */
export function InputTools() {
  return (
    <>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <path d="M12 5 V19 M5 12 H19" {...stroke} />
      </svg>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <path d="M4 8 H8 L9.5 6 H14.5 L16 8 H20 V18 H4 Z" {...stroke} />
        <circle cx="12" cy="12.5" r="3" {...stroke} />
      </svg>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <rect x="4" y="5" width="16" height="14" rx="2" {...stroke} />
        <circle cx="9" cy="10" r="1.6" {...stroke} />
        <path d="M4 17 L10 12 L14 15 L16 13 L20 17" {...stroke} />
      </svg>
    </>
  );
}
