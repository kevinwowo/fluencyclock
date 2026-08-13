import { createFileRoute } from '@tanstack/react-router';
import { eq } from 'drizzle-orm';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { subscriber } from '@/config/db/schema';
import { envConfigs } from '@/config';
import { db } from '@/core/db';
import { Link } from '@/core/i18n/navigation';
import { isWellFormedUnsubscribeToken } from '@/lib/subscribe-token';
import { absoluteUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * Unsubscribe.
 *
 * GET renders a confirmation with a single button; POST performs it and
 * redirects back with the outcome.
 *
 * That extra click exists for a specific reason: mail clients, corporate
 * security scanners, and link previewers follow every GET link in a message.
 * If the link itself unsubscribed, a scanner would silently remove people who
 * never touched it, and the first sign would be a list that quietly shrinks.
 * From the reader's side it is still one click from the email, and the page
 * needs no JavaScript.
 *
 * The row is marked, never deleted. A deleted row can be re-added by a later
 * import and mailed again; a marked one cannot.
 */

type State = 'confirm' | 'done' | 'already' | 'invalid';

const STATES: State[] = ['confirm', 'done', 'already', 'invalid'];

const COPY: Record<State, { title: string; body: string }> = {
  confirm: {
    title: 'Unsubscribe?',
    body: 'One click and we stop emailing you. Nothing else changes, and you can sign up again any time.',
  },
  done: {
    title: 'Done — you are unsubscribed.',
    body: 'We will not email you again. Sorry to see you go.',
  },
  already: {
    title: 'You are not on the list.',
    body: 'Either you already unsubscribed, or this link is no longer valid. Either way there is nothing left to do.',
  },
  invalid: {
    title: 'That link did not work.',
    body: 'It may have been truncated by your email client. Copy the whole link from the email, or get in touch and we will remove you by hand.',
  },
};

function UnsubscribePage() {
  const { state, token } = Route.useLoaderData();
  const copy = COPY[state];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1 px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-[52ch]">
          <h1 className="font-serif text-3xl font-normal tracking-tight">
            {copy.title}
          </h1>
          <p className="mt-4 text-muted-foreground">{copy.body}</p>

          {state === 'confirm' && (
            <form method="post" className="mt-8">
              <input type="hidden" name="t" value={token} />
              <button
                type="submit"
                className="h-11 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Unsubscribe me
              </button>
            </form>
          )}

          <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
            <Link href="/calculator" className="underline underline-offset-4">
              Back to the calculator
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/** Marks the row. Returns what to tell the reader. */
async function markUnsubscribed(token: string): Promise<State> {
  const rows = await db()
    .select({ id: subscriber.id, unsubscribedAt: subscriber.unsubscribedAt })
    .from(subscriber)
    .where(eq(subscriber.unsubscribeToken, token))
    .limit(1);

  // An unknown token and an already-unsubscribed one get the same answer.
  // Distinguishing them would turn this page into a way of testing whether a
  // given token is real.
  if (!rows.length || rows[0].unsubscribedAt) return 'already';

  await db()
    .update(subscriber)
    .set({ unsubscribedAt: new Date() })
    .where(eq(subscriber.unsubscribeToken, token));

  return 'done';
}

export const Route = createFileRoute('/unsubscribe')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData().catch(() => null);
        const token = form?.get('t')?.toString();

        let state: State = 'invalid';
        if (isWellFormedUnsubscribeToken(token)) {
          try {
            state = await markUnsubscribed(token);
          } catch (error) {
            console.error('[unsubscribe] failed to mark subscriber', error);
          }
        }

        // 303 so a refresh does not resubmit. The token is dropped from the
        // URL here — it has done its job and does not belong in history.
        const back = new URL('/unsubscribe', request.url);
        back.searchParams.set('s', state);
        return new Response(null, {
          status: 303,
          headers: { Location: back.toString(), 'Cache-Control': 'no-store' },
        });
      },
    },
  },
  loaderDeps: ({ search }) => ({
    t: (search as { t?: string })?.t,
    s: (search as { s?: string })?.s,
  }),
  loader: ({ deps }) => {
    const locale = getLocale();
    const base = { locale, url: canonicalUrl('/unsubscribe', locale) };

    // Coming back from the POST: show the outcome, never re-run anything.
    if (deps.s && STATES.includes(deps.s as State)) {
      return { ...base, state: deps.s as State, token: '' };
    }

    if (!isWellFormedUnsubscribeToken(deps.t)) {
      return { ...base, state: 'invalid' as State, token: '' };
    }
    return { ...base, state: 'confirm' as State, token: deps.t };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Unsubscribe | ${envConfigs.app_name}` },
      // Never index this — the URL carries a per-person token.
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: loaderData?.url ? [{ rel: 'canonical', href: loaderData.url }] : [],
  }),
  component: UnsubscribePage,
});
