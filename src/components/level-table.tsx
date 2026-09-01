import {
  CEFR_LEVELS,
  TARGET_LEVEL_FACTOR,
  type CefrLevel,
  type Language,
} from '@/lib/fsi';

/**
 * Hours to each CEFR level in one language, computed rather than quoted.
 *
 * The competing pages all publish a table like this and none of them sources
 * it. Checked 2026-08-30, lingoda.com's Spanish table reads A1 100-150, A2
 * 200, B1 400, B2 600, C1 800, C2 1000+ with no attribution — which are
 * Cambridge English's published guided-learning-hour bands for *English*
 * exams, reused as absolute hours for Spanish.
 *
 * This table is built the other way round: the absolute hours come from that
 * language's own FSI baseline, and only the *shape* of the curve between
 * levels comes from Cambridge. That distinction is the entire reason this page
 * is worth having, so the note under the table states it rather than leaving
 * the reader to assume the numbers are measured. See TARGET_LEVEL_FACTOR in
 * src/lib/fsi/proficiency.ts, which carries the same disclosure, and
 * /how-we-test, which shows the coefficients.
 */

/**
 * What each level lets a learner do, in plain terms.
 *
 * Deliberately paraphrase rather than quotation. The Council of Europe's own
 * global-scale page sits behind bot protection that a fetch cannot clear
 * (checked 2026-08-30), so we have not verified its wording first-hand and
 * will not present a quotation we could not open. /blog/cefr-levels-explained
 * is where the framework itself is discussed.
 */
const CAN_DO: Record<CefrLevel, string> = {
  A1: 'Introduce yourself, ask and answer simple questions about immediate needs, understand slow careful speech.',
  A2: 'Handle routine exchanges — shopping, directions, describing your background — in short, direct sentences.',
  B1: 'Cope with most situations while travelling, describe experiences and give reasons, follow the gist of familiar topics.',
  B2: 'Hold a fluent, spontaneous conversation with a native speaker without strain on either side; follow a technical discussion in your own field.',
  C1: 'Use the language flexibly for social, academic and professional purposes; understand implicit meaning in demanding texts.',
  C2: 'Understand essentially everything heard or read, and express yourself precisely in complex situations.',
};

export function levelRows(language: Language) {
  return CEFR_LEVELS.map((level) => ({
    level,
    hours: Math.round(language.baselineHours * TARGET_LEVEL_FACTOR[level]),
    canDo: CAN_DO[level],
  }));
}

export function LevelTable({ language }: { language: Language }) {
  const rows = levelRows(language);
  return (
    <>
      <div className="mt-10 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-4 font-medium">Level</th>
              <th className="py-2 pr-4 font-medium">Hours to reach it</th>
              <th className="py-2 font-medium">What it means</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.level} className="border-b border-border last:border-0">
                <td className="py-2.5 pr-4 font-medium">{r.level}</td>
                <td className="py-2.5 pr-4 tabular-nums">{r.hours}</td>
                <td className="py-2.5 text-muted-foreground">{r.canDo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Cumulative hours of instruction, not hours remaining from the level
        below. They start from the {language.name} figure the US Foreign
        Service Institute&rsquo;s current training schedule supports ({language.baselineHours}{' '}
        class hours to integrated ILR 3 in speaking and listening) and split it across the levels using
        the shape of Cambridge English&rsquo;s published guided-learning-hour
        bands. <strong>The split is our estimate</strong> — Cambridge publishes
        those bands for English, and we take only the curve from them, not the
        hours.
      </p>
    </>
  );
}
