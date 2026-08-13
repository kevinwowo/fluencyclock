import { envConfigs } from '@/config';
import { Link } from '@/core/i18n/navigation';

/**
 * The tip jar.
 *
 * Renders nothing until `VITE_BUYMEACOFFEE_URL` is set, so a missing account
 * shows an absence rather than a dead link.
 *
 * Two rules about where this goes, both from the same reasoning that governs
 * affiliate links:
 *
 *   1. Never on a page that already has a commercial ask. /courses and
 *      /compare carry an affiliate link; adding a tip request to those is
 *      asking twice for the same visit.
 *   2. Never before the reader has been given anything. It sits under a
 *      result or in the footer, never above the fold on a page they just
 *      landed on.
 *
 * The copy names the affiliate income rather than hiding it. A tip request
 * that implies the site has no other revenue would be the kind of quiet
 * omission this whole project argues against — and a reader who later finds
 * the commission disclosure would be right to feel misled.
 */

export function SupportLink({ variant = 'inline' }: { variant?: 'inline' | 'block' }) {
  const url = envConfigs.buy_me_a_coffee_url;
  if (!url) return null;

  const anchor = (
    <a
      href={url}
      target="_blank"
      rel="noopener nofollow"
      className="underline underline-offset-4"
    >
      buy me a coffee
    </a>
  );

  if (variant === 'inline') {
    return (
      <span>
        This site is free and has no ads. If it was useful, you can {anchor}.
      </span>
    );
  }

  return (
    <section className="mt-12 rounded-xl border border-border p-6 text-sm text-muted-foreground">
      <p>
        <strong className="text-foreground">
          This tool is free and carries no ads or affiliate links.
        </strong>{' '}
        It is funded by commission on some course links elsewhere on the site —{' '}
        <Link href="/how-we-test" className="underline underline-offset-4">
          which pages, and how that is kept out of the recommendations
        </Link>
        .
      </p>
      <p className="mt-3">
        If you got something out of this and are not going to buy a course, you
        can {anchor} instead. Entirely optional, and it changes nothing about
        what the calculator tells you.
      </p>
    </section>
  );
}
