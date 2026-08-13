import { createFileRoute } from '@tanstack/react-router';
import { eq } from 'drizzle-orm';

import { subscriber } from '@/config/db/schema';
import { db } from '@/core/db';
import { checkEmail } from '@/lib/email-address';
import { getUuid } from '@/lib/hash';
import { generateUnsubscribeToken } from '@/lib/subscribe-token';
import { enforceMinIntervalRateLimit } from '@/lib/rate-limit';
import { sanitiseField } from '@/lib/tracking';

/**
 * Mailing-list signup.
 *
 * A plain form POST that redirects back with a status flag, so the form works
 * with JavaScript disabled — same reasoning as the calculator. The mailing
 * list is the one asset no merchant can revoke (docs/PRODUCT.md), so it
 * should not depend on a bundle loading.
 *
 * Single opt-in: the row is confirmed at the moment it is created, because no
 * confirmation email is sent. `confirmedAt` stays in the schema so switching
 * to double opt-in later is a code change, not a migration.
 *
 * That choice puts the whole weight of consent on the form itself. It has to
 * say plainly what someone is signing up for, and every mail has to carry a
 * working one-click unsubscribe — under GDPR the record of consent IS the
 * form, and there is no confirmation click to fall back on.
 *
 * Collecting an address makes this site the sender, whatever the emails end
 * up promoting. Affiliate newsletters are commercial messages, so CAN-SPAM's
 * opt-out and postal-address requirements apply here, not to the merchants
 * whose products get mentioned. See /unsubscribe.
 */

/** Status codes echoed back in the redirect. Deliberately coarse. */
type Status = 'ok' | 'invalid' | 'duplicate' | 'error' | 'rate_limited';

function redirectBack(to: string, status: Status): Response {
  const url = new URL(to);
  url.searchParams.set('subscribed', status);
  url.hash = 'subscribe';
  return new Response(null, {
    status: 303, // POST → GET, so a refresh does not resubmit
    headers: { Location: url.toString(), 'Cache-Control': 'no-store' },
  });
}

/**
 * Where to send the user afterwards.
 *
 * Same-origin only. A `return_to` from the request is attacker-controlled,
 * and honouring an absolute URL would turn this into an open redirect.
 */
function safeReturnTo(raw: string | null, request: Request): string {
  const base = new URL(request.url);
  const fallback = new URL('/', base);
  if (!raw) return fallback.toString();
  try {
    const candidate = new URL(raw, base);
    if (candidate.origin !== base.origin) return fallback.toString();
    candidate.search = '';
    candidate.hash = '';
    return candidate.toString();
  } catch {
    return fallback.toString();
  }
}

export const Route = createFileRoute('/api/subscribe')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData().catch(() => null);
        const returnTo = safeReturnTo(
          form?.get('return_to')?.toString() ?? null,
          request
        );

        if (!form) return redirectBack(returnTo, 'error');

        // Honeypot: a field hidden from humans and irresistible to bots.
        // Answer 'ok' rather than an error — telling a bot it was detected
        // just teaches it to try again without the field.
        if (form.get('website')?.toString().trim()) {
          return redirectBack(returnTo, 'ok');
        }

        const limited = enforceMinIntervalRateLimit(request, {
          intervalMs: 10_000,
          keyPrefix: 'subscribe',
        });
        if (limited) return redirectBack(returnTo, 'rate_limited');

        const check = checkEmail(form.get('email')?.toString());
        if (!check.ok) return redirectBack(returnTo, 'invalid');

        try {
          const existing = await db()
            .select({
              id: subscriber.id,
              unsubscribedAt: subscriber.unsubscribedAt,
            })
            .from(subscriber)
            .where(eq(subscriber.email, check.email))
            .limit(1);

          if (existing.length) {
            // Someone who unsubscribed and later signs up again has given
            // fresh consent. Clear the flag rather than silently ignoring
            // them — refusing to re-add is its own kind of broken.
            if (existing[0].unsubscribedAt) {
              await db()
                .update(subscriber)
                .set({ unsubscribedAt: null, confirmedAt: new Date() })
                .where(eq(subscriber.id, existing[0].id));
              return redirectBack(returnTo, 'ok');
            }
            return redirectBack(returnTo, 'duplicate');
          }

          await db()
            .insert(subscriber)
            .values({
              id: getUuid(),
              email: check.email,
              fromPage: sanitiseField(form.get('from')?.toString(), 200),
              locale: sanitiseField(form.get('locale')?.toString(), 16),
              // Single opt-in — see the note at the top of this file.
              confirmedAt: new Date(),
              // Generated now, not at send time: every email has to carry a
              // working opt-out, and a row with no token cannot be mailed.
              unsubscribeToken: generateUnsubscribeToken(),
            });
        } catch (error) {
          console.error('[subscribe] failed to store subscriber', error);
          return redirectBack(returnTo, 'error');
        }

        return redirectBack(returnTo, 'ok');
      },
    },
  },
});
