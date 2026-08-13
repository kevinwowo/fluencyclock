import { createRouter } from '@tanstack/react-router';

import { deLocalizeUrl, localizeUrl } from '@/paraglide/runtime.js';
import { parseSearch, stringifySearch } from '@/lib/search-params';

import { routeTree } from './routeTree.gen';

export function getRouter() {
  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    scrollRestoration: true,
    // Every form here is a plain GET form, so the router should speak what
    // those forms emit: repeated keys rather than JSON arrays. Without this a
    // calculator submission with two languages ticked 307s to a
    // JSON-encoded URL — see src/lib/search-params.ts.
    parseSearch,
    stringifySearch,
    // Paraglide owns locale prefixes: incoming URLs are de-localized before
    // matching (routes are locale-free), outgoing hrefs get re-localized.
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),
      output: ({ url }) => localizeUrl(url),
    },
  });
  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
