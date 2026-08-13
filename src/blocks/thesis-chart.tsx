import { HoursChart } from '@/components/hours-chart';
import { RANKINGS, buildRankingRows } from '@/components/difficulty-ranking';
import { Link } from '@/core/i18n/navigation';

/**
 * The site's argument, on the homepage, as a picture.
 *
 * The homepage had 58 SVGs and every one of them was a decorative icon. The
 * single most persuasive thing this project has — that difficulty is four
 * steps rather than a gradient, visible because bars in a band are exactly
 * equal — sat only on the ranking pages.
 *
 * That is not a missing photograph. It is the thesis being absent from the
 * page most people see first.
 *
 * Same component the ranking pages use, so it cannot drift from them: one
 * hue, no colour-coding by value, band names as group headings because a
 * name is information a colour cannot carry.
 */
export function ThesisChart({ locale }: { locale: string }) {
  const rows = buildRankingRows(RANKINGS.hardest, locale);

  return (
    <section className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-[68ch]">
        <h2 className="font-serif text-3xl font-normal tracking-tight">
          Difficulty is not a gradient
        </h2>
        <p className="mt-4 text-muted-foreground">
          The Foreign Service Institute publishes four hour bands, not a
          ranking. Everything inside a band costs the same — Mandarin,
          Cantonese, Japanese, Korean and Arabic are one figure, and no
          published data separates them. The steps below are what that looks
          like.
        </p>

        <div className="mt-10">
          <HoursChart rows={rows} />
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          Spanish to Mandarin is a factor of 3.7. That ratio is the most
          robust thing here: it survives every assumption you might dispute
          about class hours or endpoints, because the same assumptions apply
          to both.{' '}
          <Link
            href="/hardest-languages-to-learn"
            className="underline underline-offset-4"
          >
            The full table
          </Link>
          , or{' '}
          <Link href="/calculator" className="underline underline-offset-4">
            your own numbers
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
