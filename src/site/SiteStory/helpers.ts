export const label = (value: number) => String(value).padStart(2, '0');

export function keyedSteps<T extends { title: string }>(steps: readonly T[]) {
  const occurrences = new Map<string, number>();
  return steps.map((entry) => {
    const occurrence = occurrences.get(entry.title) ?? 0;
    occurrences.set(entry.title, occurrence + 1);
    return { key: `${occurrence}:${entry.title}`, entry };
  });
}
