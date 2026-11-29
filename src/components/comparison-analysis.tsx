import { Link } from '@/core/i18n/navigation';
import { LanguagePageLink } from '@/components/language-page-link';
import {
  describePrice,
  type Merchant,
  pricingCheckedOn,
} from '@/data/merchants';
import { cefrRank, estimate, getMethodProfile } from '@/lib/fsi';

/**
 * The part of a comparison that can be computed.
 *
 * These pages ran 345-417 words with no outbound citation at all — thin, and
 * on the page type that carries an affiliate link. They also had the weakness
 * every comparison page on the internet has: the reader is asked to accept a
 * verdict without seeing what it rests on.
 *
 * What this site can show that a review site cannot is the arithmetic. Two
 * products with different method profiles and different ceilings produce
 * different totals for the same target, and that difference is derivable
 * rather than asserted.
 *
 * Deliberately not a scorecard. No stars, no winner, no weighted totals — we
 * have run no trials and a number invented to look objective is worse than a
 * sentence admitting judgement.
 */

/** Spanish is the most-searched Category I language; Japanese is Category IV. */
const SAMPLE = [
  { code: 'es', name: 'Spanish' },
  { code: 'ja', name: 'Japanese' },
];

export function ComparisonAnalysis({ a, b }: { a: Merchant; b: Merchant }) {
  const pa = getMethodProfile(a.methods[0]);
  const pb = getMethodProfile(b.methods[0]);

  // Compare at the lower of the two ceilings — the only level both can be
  // asked about. Comparing at a level one of them cannot reach is not a
  // comparison, it is an elimination, and the page says that separately.
  const shared =
    cefrRank(a.supportsUpTo) <= cefrRank(b.supportsUpTo)
      ? a.supportsUpTo
      : b.supportsUpTo;
  const differentCeiling = a.supportsUpTo !== b.supportsUpTo;
  const higher = cefrRank(a.supportsUpTo) > cefrRank(b.supportsUpTo) ? a : b;
  const lower = higher === a ? b : a;

  const rows = SAMPLE.map(({ code, name }) => {
    const forA = estimate({
      languageCode: code,
      knownLanguageCodes: [],
      targetLevel: shared,
      method: a.methods[0],
      minutesPerDay: 60,
      daysPerWeek: 5,
    });
    const forB = estimate({
      languageCode: code,
      knownLanguageCodes: [],
      targetLevel: shared,
      method: b.methods[0],
      minutesPerDay: 60,
      daysPerWeek: 5,
    });
    return { name, code, a: forA, b: forB };
  });

  const cost = (m: Merchant, months: number) =>
    m.pricing.model === 'free'
      ? 0
      : m.pricing.model === 'one-off'
        ? m.pricing.approxUsd
        : Math.round(m.pricing.approxMonthlyUsd * months);

  return (
    <>
      <section className="mt-12">
        <h2 className="font-serif text-xl">The same target, both ways</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Hours to <strong>{shared}</strong> at an hour a day, five days a
          week — the highest level both of these support, so the only one they
          can honestly be compared at. Method multipliers are{' '}
          {pa.factorLow}×–{pa.factorHigh}× for {a.name} and {pb.factorLow}×–
          {pb.factorHigh}× for {b.name}, rising with the level in both cases.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium">Language</th>
                <th className="py-2 pr-4 font-medium">{a.name}</th>
                <th className="py-2 pr-4 font-medium">{b.name}</th>
                <th className="py-2 font-medium">Difference</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const diff = r.a.totalHours - r.b.totalHours;
                return (
                  <tr
                    key={r.code}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <LanguagePageLink
                        code={r.code}
                        name={r.name}
                        className="underline underline-offset-4"
                      />
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {r.a.totalHours.toLocaleString()} h
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {r.b.totalHours.toLocaleString()} h
                    </td>
                    <td className="py-3 tabular-nums text-muted-foreground">
                      {diff === 0
                        ? 'none'
                        : `${Math.abs(diff).toLocaleString()} h`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.every((r) => r.a.totalHours === r.b.totalHours) && (
          <p className="mt-4 text-muted-foreground">
            Identical, because the model treats both as the same study method.
            Whatever separates these two, it is not efficiency — so the choice
            is about what you will actually keep doing, and about price.
          </p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-xl">What each costs over that project</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Spanish to {shared} at that pace runs about{' '}
          {Math.round(rows[0].a.months)} months. Over that stretch:
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {[a, b].map((m, i) => {
            const months = Math.round(
              (i === 0 ? rows[0].a.months : rows[0].b.months) || 1
            );
            const total = cost(m, months);
            return (
              <li key={m.slug}>
                <strong>{m.name}</strong> — {describePrice(m.pricing)},{' '}
                {total === 0 ? (
                  <span>nothing at all over the whole project.</span>
                ) : (
                  <span>
                    about <strong>${total.toLocaleString()}</strong> across{' '}
                    {months} months
                    {m.pricing.model === 'one-off'
                      ? ' — the purchase price, which does not repeat.'
                      : ' — and it keeps charging after that if you keep going.'}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Prices were checked on {pricingCheckedOn(a)} and {pricingCheckedOn(b)} and go stale;
          confirm on each merchant's own site before paying. A one-off and a
          subscription are also not comparable as headline prices —{' '}
          <Link
            href="/blog/buy-once-or-subscribe"
            className="underline underline-offset-4"
          >
            the break-even is about nineteen months
          </Link>
          , and most real projects run longer than that.
        </p>
      </section>

      {differentCeiling && (
        <section className="mt-12">
          <h2 className="font-serif text-xl">They do not stop in the same place</h2>
          <p className="mt-3 text-muted-foreground">
            {higher.name} supports up to <strong>{higher.supportsUpTo}</strong>{' '}
            and {lower.name} up to <strong>{lower.supportsUpTo}</strong>. Above{' '}
            {lower.supportsUpTo} the comparison stops being between these two
            and becomes a question about method — the levels past B1 are made
            of producing sentences you have not seen and finding out which were
            wrong.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            <Link
              href="/blog/why-self-study-stalls"
              className="underline underline-offset-4"
            >
              Why the penalty for studying alone grows with the level
            </Link>
            .
          </p>
        </section>
      )}

    </>
  );
}
