/**
 * Email address handling for the mailing list.
 *
 * Pure and framework-free so the rules are testable — the route that uses
 * them does I/O and cannot be.
 *
 * Validation is deliberately permissive. The only authoritative test of an
 * address is whether mail to it is delivered, and a clever regex rejects real
 * addresses (plus-tags, new TLDs, unicode domains) far more often than it
 * catches typos. We reject what is structurally impossible and let the
 * confirmation email do the rest.
 */

export const MAX_EMAIL_LENGTH = 254; // RFC 5321 path limit

const SHAPE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type EmailCheck =
  | { ok: true; email: string }
  | { ok: false; reason: 'empty' | 'too_long' | 'malformed' };

/**
 * Normalise for storage and comparison: trim and lowercase the whole address.
 *
 * RFC 5321 makes the local part case-sensitive, so the strict reading is to
 * fold only the domain. We fold both, deliberately.
 *
 * The strict version was tried first and produced exactly the failure it
 * invites: someone typing `Sam.Smith@…` once and `SAM.SMITH@…` the next time
 * becomes two subscribers, gets two copies of every mail, and counts twice.
 * No mainstream provider treats local-part case as significant, so the
 * theoretical cost of folding is close to zero and the practical cost of not
 * folding is duplicates in the one asset this project cannot replace.
 */
export function normaliseEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function checkEmail(raw: string | null | undefined): EmailCheck {
  if (!raw || !raw.trim()) return { ok: false, reason: 'empty' };
  const email = normaliseEmail(raw);
  if (email.length > MAX_EMAIL_LENGTH) return { ok: false, reason: 'too_long' };
  if (!SHAPE.test(email)) return { ok: false, reason: 'malformed' };
  return { ok: true, email };
}

/** Message shown back to the user for each failure. Never leaks internals. */
export const EMAIL_ERRORS: Record<
  Exclude<EmailCheck, { ok: true }>['reason'],
  string
> = {
  empty: 'Enter an email address.',
  too_long: 'That address is too long.',
  malformed: "That does not look like an email address.",
};
