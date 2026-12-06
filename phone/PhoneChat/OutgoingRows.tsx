import { OutgoingRow } from './OutgoingRow.js';

export function OutgoingRows({
  items,
  shown,
}: {
  items: readonly string[];
  shown: number;
}) {
  return items.map((text, i) =>
    i < shown ? <OutgoingRow key={text} text={text} first={i === 0} /> : null,
  );
}
