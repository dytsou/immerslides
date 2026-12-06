import { stroke } from './helpers.js';

/* The text field, with its emoji button, and the voice button. */
export function InputField() {
  return (
    <>
      <div className="line-field">
        <span>Aa</span>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" {...stroke} />
          <circle cx="9" cy="10" r="1" fill="#111" />
          <circle cx="15" cy="10" r="1" fill="#111" />
          <path d="M8.5 14 Q12 17 15.5 14" {...stroke} />
        </svg>
      </div>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <rect x="9" y="3" width="6" height="11" rx="3" {...stroke} />
        <path d="M6 11 A6 6 0 0 0 18 11 M12 17 V21" {...stroke} />
      </svg>
    </>
  );
}
