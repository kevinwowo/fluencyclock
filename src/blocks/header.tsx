import { SiteHeader } from "@/components/site-header";
import { publishedPosts } from "@/content/posts";
import { m } from "@/paraglide/messages.js";

/**
 * `/pricing` is gone with the payment modules. The nav only ever points at
 * pages that exist.
 *
 * Ordered by what search data says the pages are worth, not by what a
 * template put there. `/compare` was in this bar and is out: the whole
 * comparison cluster is 8,690/mo and mostly brand navigation
 * (docs/KEYWORDS.md), and it is a conversion page rather than an entry
 * point. `Difficulty` replaced it — the hardest/easiest cluster is
 * 90,000+/mo, the largest on the site by an order of magnitude, and it was
 * not in the nav at all. `/compare` and `/courses` stay one click away in
 * the footer, which is where conversion pages belong.
 *
 * Blog is conditional on there being posts. It shipped in the nav while the
 * page said "No posts yet", which spends a nav slot on nothing and invites
 * a crawler to index an empty page. Gated on the count rather than deleted,
 * because the link should come back by itself the day a post is written.
 */
export function Header() {
  const navLinks = [
    { href: "/calculator", label: "Calculator" },
    { href: "/tools", label: "Tools" },
    { href: "/how-long-to-learn", label: "Languages" },
    { href: "/hardest-languages-to-learn", label: "Difficulty" },
    { href: "/how-we-test", label: "How it works" },
    ...(publishedPosts().length
      ? [{ href: "/blog", label: m["landing.nav.blog"]() }]
      : []),
  ];

  return <SiteHeader navLinks={navLinks} ctaHref="/calculator" />;
}
