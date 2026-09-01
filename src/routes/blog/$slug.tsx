import { MDXProvider } from '@mdx-js/react';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArrowLeft, Calendar } from 'lucide-react';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { mdxComponents } from '@/components/mdx-components';
import { JsonLd, articleSchema, breadcrumbSchema } from '@/components/seo/json-ld';
import { Sources } from '@/components/sources';
import { envConfigs } from '@/config';
import { AUTHOR, PUBLISHER } from '@/data/author';
import { relatedPosts } from '@/content/posts/related';
import { listSources, postSourceIds } from '@/data/sources';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { formatPostDate, loadLocalPost } from '@/content/posts';
import { getBlogPostFn } from '@/content/posts/server';
import { Link } from '@/core/i18n/navigation';
import { m } from '@/paraglide/messages.js';
import { getLocale } from '@/paraglide/runtime.js';

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    const locale = getLocale();
    const post = await getBlogPostFn({
      data: { slug: params.slug, locale },
    });
    if (!post) throw notFound();
    return { locale, post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { post } = loaderData;
    const canonical = canonicalUrl(`/blog/${post.slug}`, post.contentLocale);
    // Posts shipped with title and description only — no OG tags, so every
    // share fell back to whatever the platform scraped, and no Article
    // schema, so the byline was invisible to search. Scenario pages have had
    // both since they launched; posts were simply never brought up to match.
    const image = post.image
      ? `${envConfigs.app_url}${post.image}`
      : ogImageUrl();
    const title = `${post.seoTitle ?? post.title} | ${envConfigs.app_name}`;
    const description = post.seoDescription ?? post.description;
    return {
      meta: [
        { title },
        // A draft is reachable so it can be read and corrected. It must not
        // be indexable while it is — the whole point of the review gate is
        // that nothing reaches search before a person has checked it.
        ...(post.draft
          ? [{ name: 'robots', content: 'noindex, nofollow' }]
          : []),
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: canonical },
        { property: 'og:image', content: image },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: canonical }],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const { locale, post } = Route.useLoaderData();
  const canonical = canonicalUrl(`/blog/${post.slug}`, post.contentLocale);
  const sourceIds = postSourceIds(post.slug);
  const related = relatedPosts(post.slug, { includeDrafts: post.draft });

  // Posts are MDX modules resolved from the bundled glob map — components
  // can't serialize through the loader, so the route re-resolves them here.
  const Content = loadLocalPost(post.slug, post.contentLocale)?.default ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd
        data={articleSchema({
          headline: post.title,
          description: post.description,
          url: canonical,
          datePublished: post.createdAt,
          dateModified: post.updatedAt,
          authorName: post.authorName ?? AUTHOR.name,
          authorUrl: `${envConfigs.app_url}${AUTHOR.url}`,
          authorId: `${envConfigs.app_url}${AUTHOR.id}`,
          image: post.image ? `${envConfigs.app_url}${post.image}` : undefined,
          publisherName: PUBLISHER.name,
          publisherUrl: envConfigs.app_url,
          publisherId: `${envConfigs.app_url}${PUBLISHER.id}`,
          publisherLogo: `${envConfigs.app_url}${PUBLISHER.logo}`,
          inLanguage: post.contentLocale,
          citations: listSources(sourceIds).map((source) => source.url),
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', url: envConfigs.app_url },
          { name: 'Blog', url: canonicalUrl('/blog', post.contentLocale) },
          { name: post.title, url: canonical },
        ])}
      />
      <Header />
      <main className="flex-1 px-6 py-12 md:px-8 md:py-16">
        <article className="mx-auto max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            {m['blog.back_to_blog']()}
          </Link>

          <header className="mt-8 mb-6 border-b border-border pb-6">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {post.title}
            </h1>
            {post.description && (
              <p className="mt-3 text-muted-foreground">{post.description}</p>
            )}
            <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" />
                {post.updatedAt !== post.createdAt
                  ? `${locale === 'zh' ? '更新于' : 'Updated'} ${formatPostDate(post.updatedAt, locale)}`
                  : formatPostDate(post.createdAt, locale)}
              </span>
              {(post.authorName || post.authorImage) && (
                <span className="inline-flex items-center gap-2">
                  {post.authorImage && (
                    <img
                      src={post.authorImage}
                      alt={post.authorName || ''}
                      width={20}
                      height={20}
                      className="size-5 rounded-full object-cover"
                    />
                  )}
                  {post.authorName}
                </span>
              )}
            </div>
          </header>

          {post.draft && (
            <p className="mb-8 rounded-lg border border-foreground/30 bg-foreground/[0.03] px-4 py-3 text-sm">
              <strong>Draft — not reviewed.</strong> Reachable at this URL for
              checking, kept out of the blog index, the sitemap, and search.
              Figures and sources in it have not been signed off.
            </p>
          )}

          {post.image && (
            // Explicit dimensions: these are generated 1200x630 cards, and an
            // unsized one would be the only source of layout shift on a page
            // that ships no JavaScript.
            <img
              src={post.image}
              alt=""
              width={1200}
              height={630}
              decoding="async"
              className="mb-8 w-full rounded-2xl border border-border object-cover"
            />
          )}

          {Content && (
            <div className="text-[15px] leading-7 text-foreground/90">
              <MDXProvider components={mdxComponents}>
                <Content />
              </MDXProvider>
            </div>
          )}

          {related.length > 0 && (
            <nav className="mt-14 border-t border-border pt-8">
              <h2 className="font-serif text-xl font-normal">Related</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {post.draft
                  ? 'Drafts included, because this page is one — the published version links only to reviewed posts.'
                  : 'Selected from the source graph, with fallback links that keep every article connected.'}
              </p>
              <ul className="mt-5 space-y-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/blog/${r.slug}`}
                      className="font-medium underline underline-offset-4"
                    >
                      {r.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {r.description}
                    </p>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {sourceIds.length > 0 && (
            <Sources
              ids={sourceIds}
              intro="Every figure above, and where it came from. A post that traces other people's unsourced numbers does not get to have any of its own."
            />
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}
