export const classes = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(' ');

export const stroke = {
  fill: 'none',
  stroke: '#111',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;
