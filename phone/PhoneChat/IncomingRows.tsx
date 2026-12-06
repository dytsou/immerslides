import { IncomingRow } from './IncomingRow.js';

export function IncomingRows({
  items,
  shown,
}: {
  items: readonly string[];
  shown: number;
}) {
  return items.map((text, i) =>
    i < shown ? <IncomingRow key={text} text={text} first={i === 0} /> : null,
  );
}
