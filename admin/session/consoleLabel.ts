/* The button's label, which names the console when the deck gives a name. */
export function consoleLabel(name?: string) {
  return name ? `Presenter console (${name}, P)` : 'Presenter console (P)';
}
