/* Copies the page's styles into the presenter window and returns the element the console renders into. */
export function createPresenterWindow(
  popup: Window,
  title: string,
  lang: string,
) {
  const doc = popup.document;
  doc.title = title;
  doc.documentElement.lang = lang;
  const base = doc.createElement('base');
  base.href = document.baseURI;
  doc.head.append(base);
  for (const source of document.querySelectorAll(
    'style, link[rel="stylesheet"]',
  )) {
    const style = source.cloneNode(true) as HTMLStyleElement | HTMLLinkElement;
    if (source instanceof HTMLLinkElement && style instanceof HTMLLinkElement)
      style.href = source.href;
    doc.head.append(style);
  }
  doc.body.style.margin = '0';
  const container = doc.createElement('div');
  container.className = 'immerslides-presenter';
  doc.body.append(container);
  return container;
}

/* Opens the presenter window. Returns null when the browser blocks the popup. */
export function openPresenterWindow(title: string, lang: string) {
  const popup = window.open('', '_blank', 'popup,width=1360,height=900');
  if (!popup) return null;
  const container = createPresenterWindow(popup, title, lang);
  return { window: popup, container };
}
