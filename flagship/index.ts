/* Chapter switches on Cloudflare Flagship. Import the parts you need, or this barrel:
   - `immerslides/flagship`: the chapter gate, the audience hook, the Flagship server helpers and setup.
   Everything here runs outside Cloudflare, except server.ts, which only needs fetch. */
export * from './chapters.js';
export * from './client.js';
export * from './server.js';
export * from './setup.js';
