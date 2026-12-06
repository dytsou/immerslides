/* How long the audience may keep a flag answer, and how long a console push outranks the polls.
   The two are one rule: a push must outlast the cache, or a poll answered from the cache could
   overwrite it. Both sides of the wire read these values, so they live in one place. */

/** How long the server keeps a flag list in one isolate (see server.ts). */
export const FLAG_CACHE_TTL_MS = 2000;

/** How long polls are ignored after a push. */
export const PIN_MS = FLAG_CACHE_TTL_MS + 3000;
