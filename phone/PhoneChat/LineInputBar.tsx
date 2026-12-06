import { InputField } from './InputField.js';
import { InputTools } from './InputTools.js';

export function LineInputBar() {
  return (
    <>
      <div className="line-input" aria-hidden="true">
        <InputTools />
        <InputField />
      </div>
      <div className="line-home" aria-hidden="true" />
    </>
  );
}
