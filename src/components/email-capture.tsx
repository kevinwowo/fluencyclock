/**
 * Mailing-list signup form.
 *
 * A plain POST form with no JavaScript: it works with a dead bundle, and the
 * mailing list is the one asset that survives a merchant closing its
 * programme (docs/PRODUCT.md), so it should not be the thing that breaks.
 *
 * Status comes back as a `?subscribed=` flag on the redirect rather than
 * client state.
 */

const MESSAGES: Record<string, { tone: 'ok' | 'warn'; text: string }> = {
  ok: {
    tone: 'ok',
    text: 'You are on the list. Next time a language goes up, you will hear about it.',
  },
  duplicate: {
    tone: 'ok',
    text: 'That address is already on the list.',
  },
  invalid: {
    tone: 'warn',
    text: 'That does not look like an email address. Try again?',
  },
  rate_limited: {
    tone: 'warn',
    text: 'One at a time — give it a few seconds.',
  },
  error: {
    tone: 'warn',
    text: 'Something broke on our end. Try again in a minute.',
  },
};

export function EmailCapture({
  fromPage,
  locale,
  status,
  heading = 'New languages, as they land',
  blurb = 'We are adding one language at a time, each with its own breakdown rather than a template. No more than once a month, and nothing else.',
}: {
  fromPage: string;
  locale: string;
  /** The `?subscribed=` flag, when the page was reached from a submission. */
  status?: string;
  heading?: string;
  blurb?: string;
}) {
  const message = status ? MESSAGES[status] : undefined;

  return (
    <aside
      id="subscribe"
      className="my-12 rounded-lg border border-border bg-foreground/[0.03] p-6"
    >
      <h2 className="font-serif text-lg">{heading}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{blurb}</p>

      <form
        method="post"
        action="/api/subscribe"
        className="mt-4 flex flex-col gap-3 sm:flex-row"
      >
        <input type="hidden" name="from" value={fromPage} />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="return_to" value={fromPage} />

        {/* Honeypot. Hidden from people, irresistible to bots. Not
            `display:none` — some bots skip those; this is off-screen and
            removed from the accessibility tree instead. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="website">Leave this empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <label htmlFor="subscribe-email" className="sr-only">
          Email address
        </label>
        <input
          id="subscribe-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-lg border border-border bg-background px-3 text-sm"
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          Keep me posted
        </button>
      </form>

      {message && (
        <p
          role="status"
          className={
            message.tone === 'ok'
              ? 'mt-3 text-sm text-foreground'
              : 'mt-3 text-sm text-muted-foreground'
          }
        >
          {message.text}
        </p>
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        By subscribing you agree to receive occasional emails about new
        languages and updates to the model. One click to unsubscribe, in every
        email. We never sell or share the list.
      </p>
    </aside>
  );
}
