/**
 * JSON-LD structured data.
 *
 * One rule governs everything here: never mark up something the page does not
 * actually show. Schema that disagrees with visible content is structured-data
 * spam and is treated as such. See docs/SEO.md.
 */

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Content is authored by us, never user input. The escape guards against
      // a `</script>` sequence appearing inside a merchant name or caveat.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

export function softwareApplicationSchema(opts: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    // The calculator is free and requires no account. Both are true, and
    // both are the reason it can be posted to Reddit at all.
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function faqSchema(
  questions: { question: string; answer: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

/**
 * A merchant page.
 *
 * Deliberately no `aggregateRating` or `review` — we have not tested these
 * products at scale and inventing a star rating to win a rich snippet is
 * exactly the fabrication docs/CLAUDE.md forbids. Add one only when there is
 * real first-hand testing behind it.
 */
export function productSchema(opts: {
  name: string;
  description: string;
  url: string;
  brand: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    brand: { '@type': 'Brand', name: opts.brand },
  };
}

/**
 * An article with a named author.
 *
 * `author` is the point of this one. Google weighs who is behind a claim, and
 * an unattributed estimate is worth less than an attributed one — there is
 * nobody to be wrong. No `aggregateRating` anywhere on this site, for the
 * same reason we do not publish star ratings.
 */
export function articleSchema(opts: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  authorUrl: string;
  authorId: string;
  image?: string;
  publisherName: string;
  publisherUrl: string;
  publisherId: string;
  publisherLogo: string;
  inLanguage: string;
  citations?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.headline,
    description: opts.description,
    url: opts.url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': opts.url },
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    inLanguage: opts.inLanguage,
    author: {
      '@type': 'Person',
      '@id': opts.authorId,
      name: opts.authorName,
      url: opts.authorUrl,
    },
    publisher: {
      '@type': 'Organization',
      '@id': opts.publisherId,
      name: opts.publisherName,
      url: opts.publisherUrl,
      logo: { '@type': 'ImageObject', url: opts.publisherLogo },
    },
    ...(opts.citations?.length ? { citation: opts.citations } : {}),
    ...(opts.image ? { image: opts.image } : {}),
  };
}

/**
 * Site-level identity, for the homepage only.
 *
 * `publisher` on an Article names the site; this is the thing being named.
 * A one-person site still has an About page and a named author, and stating
 * that in structured data is the machine-readable half of the E-E-A-T case
 * the About page makes in prose.
 */
export function websiteSchema(opts: {
  name: string;
  description: string;
  url: string;
  authorName: string;
  authorUrl: string;
  authorId: string;
  publisherName: string;
  publisherUrl: string;
  publisherId: string;
  inLanguage: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.inLanguage,
    author: {
      '@type': 'Person',
      '@id': opts.authorId,
      name: opts.authorName,
      url: opts.authorUrl,
    },
    publisher: {
      '@type': 'Organization',
      '@id': opts.publisherId,
      name: opts.publisherName,
      url: opts.publisherUrl,
    },
  };
}

export function breadcrumbSchema(
  crumbs: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: c.name,
      item: c.url,
    })),
  };
}
