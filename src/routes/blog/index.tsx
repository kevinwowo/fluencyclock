import { createFileRoute } from '@tanstack/react-router';

import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { BlogCard } from '@/components/blog-card';
import { envConfigs } from '@/config';
import { absoluteUrl, alternateLinks, asLocale, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { formatPostDate, publishedPosts } from '@/content/posts';
import { getBlogPostsFn } from '@/content/posts/server';
import { m } from '@/paraglide/messages.js';
import { getLocale, locales, localizeUrl } from '@/paraglide/runtime.js';

export const Route = createFileRoute('/blog/')({
  loader: async () => {
    const locale = getLocale();
    const posts = await getBlogPostsFn({ data: { locale } });
    return { locale, posts };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale;
    const urlFor = (loc: string) =>
      canonicalUrl('/blog', loc);
    return {
      meta: [
        { title: `${m['blog.title']({}, { locale: asLocale(locale) })} | ${envConfigs.app_name}` },
        {
          name: 'description',
          content: m['blog.description']({}, { locale: asLocale(locale) }),
        },
        // An empty index is thin content. It is already out of the sitemap and
        // out of the nav, but a stray link or an old crawl can still reach it,
        // so say so directly. The tag disappears the moment a post exists.
        ...(publishedPosts().length
          ? []
          : [{ name: 'robots', content: 'noindex, follow' }]),
        { property: 'og:title', content: `${m['blog.title']({}, { locale: asLocale(locale) })} | ${envConfigs.app_name}` },
        {
          property: 'og:description',
          content: m['blog.description']({}, { locale: asLocale(locale) }),
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: urlFor(locale ?? 'en') },
        { property: 'og:image', content: ogImageUrl() },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        { rel: 'canonical', href: urlFor(locale ?? 'en') },
        // No zh alternate: the posts are English only. Claiming otherwise
        // is what put a false Chinese signal on ninety-seven pages.
        ...alternateLinks('/blog'),
      ],
    };
  },
  component: BlogPage,
});

function BlogPage() {
  const { locale, posts } = Route.useLoaderData();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1 px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">
              {m['blog.title']()}
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
              {m['blog.description']()}
            </p>
          </div>
          {posts.length === 0 ? (
            <p className="text-center text-muted-foreground">
              {m['blog.no_posts']()}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogCard
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  title={post.title}
                  description={post.description}
                  image={post.image}
                  date={formatPostDate(post.createdAt, locale)}
                  authorName={post.authorName}
                  authorImage={post.authorImage}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
