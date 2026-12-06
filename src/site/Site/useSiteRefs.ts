import { useState } from 'react';
import { createSiteRefs } from './helpers.js';
import type { SiteRefs } from './types.js';

/* Created once per site, so the callbacks built from it keep the same identity between renders. */
export function useSiteRefs(): SiteRefs {
  const [refs] = useState(createSiteRefs);
  return refs;
}
