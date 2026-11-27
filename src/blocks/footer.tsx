import { publishedPosts } from "@/content/posts";
import { publishedScenarios } from "@/content/scenarios";
import { liveTools, toolHref } from "@/data/tools";
import { m } from "@/paraglide/messages.js";
import {
  SiteFooter,
  type FooterColumn,
  type FooterSocial,
} from "@/components/site-footer";

export function Footer() {
  
  // The upstream boilerplate's "Settings" and "Admin" links pointed at routes
  // this project deleted. Placeholder socials are gone too — a footer full of
  // links to github.com and x.com is exactly the tell that makes a site read
  // as a template. Columns come back as the real routes land: /calculator,
  // /how-we-test, /courses, /about.
  // The crawl map. The header carries the journey; the footer carries the
  // structure, so every hub is one hop from every page and no section
  // depends on a single inbound link.
  //
  // Hubs and their top entries, not every page: /tools and
  // /how-long-to-learn each list their own children, so repeating forty
  // links in the footer of every page would spread link equity thinner
  // without making anything more reachable.
  const columns: FooterColumn[] = [
    {
      title: "Tools",
      links: liveTools().map((t) => ({ label: t.name, href: toolHref(t) })),
    },
    {
      title: "Languages",
      links: [
        { label: "All languages", href: "/how-long-to-learn" },
        ...publishedScenarios()
          .slice(0, 5)
          .map((s) => ({
            label: s.title.replace(/^How long does it take to learn /, "")
              .replace(/^How long to learn /, "")
              .replace(/\?$/, ""),
            href: `/how-long-to-learn/${s.slug}`,
          })),
      ],
    },
    {
      title: "Difficulty",
      links: [
        { label: "Hardest languages", href: "/hardest-languages-to-learn" },
        { label: "Easiest language", href: "/easiest-languages-to-learn" },
        { label: "How it works", href: "/how-we-test" },
      ],
    },
    {
      title: "Courses",
      links: [
        { label: "All courses", href: "/courses" },
        { label: "Comparisons", href: "/compare" },
      ],
    },
    {
      title: "Site",
      links: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Editorial policy", href: "/editorial-policy" },
        // Same gate as the header: an empty blog is not a destination.
        ...(publishedPosts().length
          ? [{ label: m["landing.footer.blog"](), href: "/blog" }]
          : []),
      ],
    },
    {
      title: m["landing.footer.legal"](),
      links: [
        { label: m["landing.footer.privacy"](), href: "/privacy-policy" },
        { label: m["landing.footer.terms"](), href: "/terms-of-service" },
      ],
    },
  ];

  const socials: FooterSocial[] = [];

  return (
    <SiteFooter
      tagline={m["landing.footer.tagline"]()}
      columns={columns}
      socials={socials}
    />
  );
}
