import { Link } from '@/core/i18n/navigation';
import { LanguagePageLink } from '@/components/language-page-link';
import {
  describePrice,
  listMerchants,
  type Merchant,
  monthlyEquivalentUsd,
  ONE_OFF_AMORTISATION_MONTHS,
  pricingCheckedOn,
} from '@/data/merchants';
import {
  cefrRank,
  estimate,
  getLanguage,
  getMethodProfile,
  listMethods,
} from '@/lib/fsi';

/**
 * The case for and against a merchant, computed rather than written.
 *
 * These pages were 115 words: a one-line pitch, four data rows, a "not for"
 * list and a button. They are the only pages on the site that can earn
 * anything, they receive no search traffic worth the name (the whole
 * commercial cluster is 8,690/mo and mostly brand navigation — see
 * docs/KEYWORDS.md), and they were the thinnest thing here.
 *
 * Everything below comes out of the model and the merchant record. Nothing is
 * a review — we have not run side-by-side trials and say so. What we can do
 * that a review site cannot is show what this product costs *in hours*, where
 * the model says it stops, and what the same money buys elsewhere.
 */

/** Languages used for the cost table: one per NFATC category, most-searched first. */
const BAND_SAMPLE = ['es', 'de', 'ru', 'ja'];

export function MerchantAnalysis({ merchant }: { merchant: Merchant }) {
  const method = merchant.methods[0];
  const profile = getMethodProfile(method);
  const ceiling = merchant.supportsUpTo;

  // What this product costs in hours, at the level it actually supports.
  const rows = BAND_SAMPLE.map((code) => {
    const language = getLanguage(code);
    if (!language) return null;
    const at = estimate({
      languageCode: code,
      knownLanguageCodes: [],
      targetLevel: ceiling,
      method,
      minutesPerDay: 60,
      daysPerWeek: 5,
    });
    return { language, hours: at.totalHours, months: at.months };
  }).filter((r): r is NonNullable<typeof r> => r !== null);

  // The gap between what this reaches and what most people mean by fluent.
  const b2Gap = (() => {
    if (cefrRank(ceiling) >= cefrRank('B2')) return null;
    const es = estimate({
      languageCode: 'es',
      knownLanguageCodes: [],
      targetLevel: 'B2',
      method: 'tutor',
      minutesPerDay: 60,
      daysPerWeek: 5,
    });
    return es.totalHours;
  })();

  const sameMethod = listMerchants().filter(
    (m) => m.slug !== merchant.slug && m.methods.includes(method)
  );
  const free = listMerchants().filter(
    (m) => m.slug !== merchant.slug && m.pricing.model === 'free'
  );

  return (
    <>
      <section className="mt-12">
        <h2 className="font-serif text-xl">What this costs in hours</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          {merchant.name} delivers {profile.label.toLowerCase()}, which our
          model prices at {profile.factorLow}× the NFATC baseline at A1 rising to{' '}
          {profile.factorHigh}× at C1. Below is what reaching{' '}
          <strong>{ceiling}</strong> — the level this product supports — takes
          at an hour a day, five days a week.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 font-medium">Language</th>
                <th className="py-2 pr-4 font-medium">Hours to {ceiling}</th>
                <th className="py-2 font-medium">At an hour a day</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.language.code}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-3 pr-4">
                    <LanguagePageLink
                      code={r.language.code}
                      name={r.language.name}
                      className="underline underline-offset-4"
                    />
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    {r.hours.toLocaleString()}
                  </td>
                  <td className="py-3 tabular-nums text-muted-foreground">
                    {r.months.toFixed(0)} months
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {b2Gap !== null && (
        <section className="mt-12">
          <h2 className="font-serif text-xl">Where it stops</h2>
          <p className="mt-3 text-muted-foreground">
            The model puts {profile.label.toLowerCase()} at a ceiling of{' '}
            <strong>{profile.ceiling}</strong>, and {merchant.name} itself
            supports up to {ceiling}. Most people mean roughly B2 when they say
            fluent — work in the language, follow a film, argue a point.
          </p>
          <p className="mt-3 text-muted-foreground">
            Spanish to B2 with a tutor is about{' '}
            <strong>{b2Gap.toLocaleString()} hours</strong> in this model. Its
            assumed ceiling for {profile.label.toLowerCase()} is{' '}
            <strong>{profile.ceiling}</strong>, motivated by the need for
            sustained production and corrective feedback above the early
            levels. The ceiling is a planning judgement, not a product trial —{' '}
            <Link
              href="/blog/app-only-ceiling"
              className="underline underline-offset-4"
            >
              why the model surfaces a ceiling instead of a long bar
            </Link>
            .
          </p>
          <p className="mt-3 text-muted-foreground">
            That is not a reason to avoid this product. It is a reason to know
            what it is for.
          </p>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-xl">What you actually pay</h2>
        <PriceAnalysis merchant={merchant} />
      </section>

      {(sameMethod.length > 0 || free.length > 0) && (
        <section className="mt-12">
          <h2 className="font-serif text-xl">What else does this</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Every option we track that delivers the same thing. We have not run
            side-by-side trials of any of them; what follows compares
            documented attributes and the same matching logic the calculator
            uses.
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            {[...sameMethod, ...free.filter((f) => !sameMethod.includes(f))].map(
              (m) => (
                <li key={m.slug}>
                  <Link
                    href={`/courses/${m.slug}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {m.name}
                  </Link>{' '}
                  <span className="text-muted-foreground">
                    — {describePrice(m.pricing)}, up to {m.supportsUpTo}.{' '}
                    {m.bestFor}
                  </span>
                  {m.pricing.model === 'free' && (
                    <span className="text-muted-foreground">
                      {' '}
                      Earns us nothing.
                    </span>
                  )}
                </li>
              )
            )}
          </ul>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-xl">What we do not know</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>
            <strong className="text-foreground">
              We have not used this in a controlled trial.
            </strong>{' '}
            No star rating appears on this site because we have no basis for
            one. What is above is arithmetic on published attributes.
          </li>
          <li>
            <strong className="text-foreground">Prices change.</strong> Ours
            was checked on {pricingCheckedOn(merchant)} and is recorded with that date
            precisely so you can distrust it once it ages. Confirm on their
            site before paying.
          </li>
          <li>
            <strong className="text-foreground">
              The method coefficients are estimates.
            </strong>{' '}
            The cited NFATC timeline publishes no method or merchant
            comparison, so the {profile.factorLow}× and {profile.factorHigh}×
            above are ours.{' '}
            <Link href="/how-we-test" className="underline underline-offset-4">
              How they were set
            </Link>
            .
          </li>
        </ul>
      </section>
    </>
  );
}

function PriceAnalysis({ merchant }: { merchant: Merchant }) {
  const { pricing } = merchant;

  if (pricing.model === 'free') {
    return (
      <>
        <p className="mt-3 text-muted-foreground">
          Nothing. {merchant.name} costs no money and earns us no commission,
          and it is in our recommendations anyway — every result on this site
          includes at least one zero-commission option, which is enforced by a
          test rather than by intention.
        </p>
        <p className="mt-3 text-muted-foreground">
          The catch is not price. It is that free tools decide nothing for you:
          you supply the material, the sequence and the discipline.{' '}
          <Link href="/blog/the-free-route" className="underline underline-offset-4">
            How far the free route goes
          </Link>
          .
        </p>
      </>
    );
  }

  if (pricing.model === 'one-off') {
    const monthly = monthlyEquivalentUsd(pricing);
    const cheapestSub = listMerchants()
      .filter((m) => m.pricing.model === 'subscription')
      .map((m) => monthlyEquivalentUsd(m.pricing))
      .sort((a, b) => a - b)[0];
    const breakEven = cheapestSub
      ? Math.round(pricing.approxUsd / cheapestSub)
      : null;

    return (
      <>
        <p className="mt-3 text-muted-foreground">
          <strong className="text-foreground">
            About ${pricing.approxUsd} once
          </strong>{' '}
          — not a monthly charge. Internally we amortise a purchase over{' '}
          {ONE_OFF_AMORTISATION_MONTHS} months when comparing against a budget,
          which works out at roughly ${monthly.toFixed(0)} a month, but that
          figure is never what you are billed and never shown as a price.
        </p>
        {breakEven && (
          <p className="mt-3 text-muted-foreground">
            Against the cheapest subscription we track, this breaks even at
            about <strong>{breakEven} months</strong>. Every target above A2 in
            every language on this site takes longer than that, which is the
            whole argument —{' '}
            <Link
              href="/blog/buy-once-or-subscribe"
              className="underline underline-offset-4"
            >
              a bought course is the cheaper instrument on any real project
            </Link>
            . What a subscription buys instead is the right to stop.
          </p>
        )}
        {pricing.note && (
          <p className="mt-3 text-sm text-muted-foreground">{pricing.note}</p>
        )}
      </>
    );
  }

  const monthly = pricing.approxMonthlyUsd;
  const oneOff = listMerchants()
    .map((m) => m.pricing)
    .find((p) => p.model === 'one-off');
  const breakEven =
    oneOff && oneOff.model === 'one-off'
      ? Math.round(oneOff.approxUsd / monthly)
      : null;

  return (
    <>
      <p className="mt-3 text-muted-foreground">
        <strong className="text-foreground">
          About ${monthly} a month
        </strong>
        , which is ${monthly * 12} over a year and ${monthly * 24} over two —
        and two years is an ordinary length for a language project rather than
        a pessimistic one.
      </p>
      {breakEven && (
        <p className="mt-3 text-muted-foreground">
          At this rate you pass the price of a bought course in about{' '}
          <strong>{breakEven} months</strong>. Whether that matters depends
          entirely on whether you are still studying then, and most people are
          not — which is the honest case for renting rather than buying on a
          first attempt.
        </p>
      )}
      {merchant.recurringCommission ? null : (
        <p className="mt-3 text-sm text-muted-foreground">
          Worth disclosing: renewals pay us nothing on this programme. We are
          paid once, whether you stay a month or three years, so nothing about
          our incentive rewards you sticking with it.
        </p>
      )}
    </>
  );
}
