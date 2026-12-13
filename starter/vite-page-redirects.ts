import type { Connect, Plugin } from 'vite';

export const pages = [
  'slides',
  'site',
  'presenter',
  'en',
  'en/slides',
  'en/site',
];

/** Sends `/slides` to `/slides/` so the page and its relative URLs load from its own directory. */
export const pageRedirects = (): Plugin => {
  const redirect: Connect.NextHandleFunction = (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!pages.includes(url.pathname.slice(1))) return next();
    res.statusCode = 302;
    res.setHeader('Location', `${url.pathname}/${url.search}`);
    res.end();
  };
  return {
    name: 'immerslides:page-redirects',
    configureServer: (server) => void server.middlewares.use(redirect),
    configurePreviewServer: (server) => void server.middlewares.use(redirect),
  };
};
