import { Link } from '@/core/i18n/navigation';
import { describePrice } from '@/data/merchants';
import {
  DEFAULTS,
  estimate,
  getLanguage,
  listMethods,
  recommend,
} from '@/lib/fsi';

/**
 * Where to actually study this language, on a scenario page.
 *
 * These pages had **no link at all** to a course page — not an affiliate
 * link, not even an internal one. Seventy-three content pages funnelled
 * everything through /calculator → /results → /courses, four clicks from a
 * reader to anything that earns. That is a credibility decision taken to a
 * length it was never meant to reach.
 *
 * NO AFFILIATE LINKS HERE. CLAUDE.md forbids `/go/` outside /courses/* and
 * /compare/*, and that rule is untouched — everything below is an internal
 * link to a page on this site. What changes is that the path is now two
 * clicks instead of four.
 *
 * The list comes from the same matching rules the calculator uses, run at
 * this page's language with default settings, so it cannot disagree with
 * what the tool would say. It always contains a zero-commission option,
 * because `recommend()` guarantees one and a test enforces it.
 */

export function CourseOptions({ languageCode }: { languageCode: string }) {
  const language = getLanguage(languageCode);
  if (!language) return null;

  const input = {
    languageCode,
    knownLanguageCodes: [],
    targetLevel: DEFAULTS.targetLevel,
    method: DEFAULTS.method,
    minutesPerDay: DEFAULTS.minutesPerDay,
    daysPerWeek: DEFAULTS.daysPerWeek,
  };
  const { recommendations } = recommend(input, estimate(input));
  if (!recommendations.length) return null;

  const methodLabel = (id: string) =>
    listMethods().find((m) => m.method === id)?.label ?? id;

  return (
    <section className="mt-14 border-t border-border pt-8">
      <h2 className="font-serif text-2xl font-normal tracking-tight">
        Where to study {language.name}
      </h2>
      <p className="mt-3 text-sm text-muted-foreground">
        Matched by the same rules the calculator uses, at a B1 target with no
        prior related language. The rules were written before any of these were
        added and the ranking code cannot read commission rates — a test
        rewrites every payout and checks the order does not move.
      </p>

      <ul className="mt-6 space-y-5">
        {recommendations.map((r) => (
          <li key={r.merchant.slug} className="text-sm">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <Link
                href={`/courses/${r.merchant.slug}`}
                className="font-medium underline underline-offset-4"
              >
                {r.merchant.name}
              </Link>
              <span className="text-muted-foreground">
                {describePrice(r.merchant.pricing)} ·{' '}
                {methodLabel(r.merchant.methods[0])} · up to{' '}
                {r.merchant.supportsUpTo}
              </span>
              {r.free && (
                <span className="rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                  earns us nothing
                </span>
              )}
            </div>
            <p className="mt-1 text-muted-foreground">{r.merchant.bestFor}</p>
            {r.notFor[0] && (
              <p className="mt-1 text-muted-foreground">
                <span className="font-medium text-foreground">Not for:</span>{' '}
                {r.notFor[0]}
              </p>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted-foreground">
        Your own target and budget change this list —{' '}
        <Link href="/calculator" className="underline underline-offset-4">
          run it for your case
        </Link>
        . Prices carry the date they were checked and go stale; confirm on the
        merchant's own site before paying.
      </p>
    </section>
  );
}
