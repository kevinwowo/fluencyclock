import { ArrowRight } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';

/**
 * The one call to action a scenario page gets, dropped into MDX as
 * `<CalculatorCta />`.
 *
 * Exactly one per page, pointing at the calculator. Scenario pages carry no
 * affiliate links at all — they are the pages that have to survive being
 * posted to a subreddit, and the calculator is the only thing they sell.
 */
export function CalculatorCta({
  label = 'Work out your own timeline',
  hint = 'Your target level, the languages you already speak, and how you actually plan to study.',
}: {
  label?: string;
  hint?: string;
}) {
  return (
    <aside className="my-10 rounded-lg border border-border bg-foreground/[0.03] p-6">
      <p className="text-sm text-muted-foreground">{hint}</p>
      <Link
        href="/calculator"
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
      >
        {label}
        <ArrowRight className="size-4" />
      </Link>
    </aside>
  );
}
