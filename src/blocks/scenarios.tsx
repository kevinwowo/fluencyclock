import { ArrowRight } from 'lucide-react';

import { listScenarios } from '@/content/scenarios';
import { Link } from '@/core/i18n/navigation';
import { getLanguage } from '@/lib/fsi';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * "Start with a language" — replaces the boilerplate blog teaser on the
 * landing page.
 *
 * Scenario pages are the entry points that carry search volume, so the
 * homepage should point at them rather than at a blog that does not exist
 * yet. Drafts are shown here in development so they can be reviewed; the
 * pages themselves are noindex until published.
 */
export function Scenarios() {
  const scenarios = listScenarios(getLocale());
  if (!scenarios.length) return null;

  return (
    <section className="px-4 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <h2 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
            Start with a language
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
            What the hours actually buy you, where learners stall, and how long
            it takes at the pace you can realistically keep.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {scenarios.map((s) => {
            const language = getLanguage(s.languageCode);
            return (
              <Link
                key={s.slug}
                href={`/how-long-to-learn/${s.slug}`}
                className="group flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/20"
              >
                <h3 className="font-medium">{s.title}</h3>
                {language && (
                  <p className="text-sm text-muted-foreground">
                    {language.baselineHours}{' '}
                    {language.baselineKind === 'derived-from-official'
                      ? 'class hours derived from the NFATC schedule'
                      : 'NFATC class hours'}{' '}
                    to integrated oral ILR 3
                  </p>
                )}
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {s.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium">
                  Read
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
