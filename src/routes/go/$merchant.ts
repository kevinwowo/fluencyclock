import { createFileRoute } from '@tanstack/react-router';

import { outboundClick } from '@/config/db/schema';
import { db } from '@/core/db';
import { resolveDestination } from '@/data/merchant-urls.server';
import { getMerchant } from '@/data/merchants';
import { getUuid } from '@/lib/hash';
import { classifySource, sanitiseField } from '@/lib/tracking';

/**
 * Outbound click tracker: log, then redirect.
 *
 *   /go/babbel?from=/how-long-to-learn/chinese&p=lang:zh|to:B1&variant=a
 *
 * Every affiliate link on the site points here rather than at the merchant.
 * That is what makes a conversion attributable to a page and a query cluster,
 * which is what the validation gates in docs/PRODUCT.md are written against —
 * raw click totals cannot answer "did this come from more than one cluster?".
 *
 * Security note: the destination is resolved from our own merchant registry
 * and environment, never from the request. There is deliberately no `url`
 * parameter — accepting one would make this an open redirect, and an open
 * redirect on a domain that ranks is worth real money to a phisher.
 */

/** Never let a logging failure cost a click. */
async function logClick(row: typeof outboundClick.$inferInsert): Promise<void> {
  try {
    await db().insert(outboundClick).values(row);
  } catch (error) {
    console.error('[go] failed to log outbound click', error);
  }
}

export const Route = createFileRoute('/go/$merchant')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const merchant = getMerchant(params.merchant);

        // Unknown slug: send the visitor somewhere real rather than 404ing a
        // link that may already be published.
        if (!merchant) {
          return Response.redirect(new URL('/', request.url).toString(), 302);
        }

        const requestUrl = new URL(request.url);
        const query = requestUrl.searchParams;
        const referrer = request.headers.get('referer');

        await logClick({
          id: getUuid(),
          merchant: merchant.slug,
          fromPage: sanitiseField(query.get('from')),
          variant: sanitiseField(query.get('variant'), 64),
          profile: sanitiseField(query.get('p')),
          referrer: sanitiseField(referrer),
          source: classifySource(referrer, requestUrl.hostname),
          locale: sanitiseField(query.get('locale'), 16),
          // Cloudflare sets this at the edge. No IP is stored — it answers no
          // question worth asking and would turn a click log into personal data.
          // Vercel sets x-vercel-ip-country; cf-ipcountry is Cloudflare's. The
          // site moved to Vercel in D-012 and this kept reading only the
          // Cloudflare header, so country was empty on every click from
          // 2026-08-13 to 2026-11-27. Rows before the fix are blank, not
          // "unknown country" — do not read the gap as a traffic shift.
          country: sanitiseField(
            request.headers.get('x-vercel-ip-country') ??
              request.headers.get('cf-ipcountry'),
            8
          ),
        });

        const { url } = resolveDestination(merchant);

        return new Response(null, {
          status: 302,
          headers: {
            Location: url,
            // Affiliate URLs change; a cached redirect would keep sending
            // traffic to a dead link long after the merchant is swapped.
            'Cache-Control': 'no-store, max-age=0',
            // Keep our path and query — which encode the calculator profile —
            // out of the merchant's referrer logs.
            'Referrer-Policy': 'no-referrer',
          },
        });
      },
    },
  },
});
