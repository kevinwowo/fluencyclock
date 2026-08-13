import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => {
        // No blanket `Disallow: /*?*` here, deliberately.
        //
        // Disallow blocks crawling, not indexing: a query-param URL shared on
        // Reddit could still be indexed as a bare, contentless entry, and
        // Google would never see the page's own noindex because it was
        // forbidden from fetching it. Result pages carry `noindex` in their
        // own <head> instead — see docs/SEO.md.
        const body = [
          'User-Agent: *',
          'Allow: /',
          'Disallow: /api/',
          'Disallow: /go/',
          '',
          `Sitemap: ${envConfigs.app_url}/sitemap.xml`,
          '',
        ].join('\n');
        return new Response(body, {
          headers: { 'Content-Type': 'text/plain' },
        });
      },
    },
  },
});
