import { createServerFn } from '@tanstack/react-start';

import type { BlogPost, BlogPostDetail } from './index';
import { publishedPosts, resolveLocalPost } from './index';

/**
 * Posts come from MDX files in this directory, tracked in git — there is no
 * database-backed CMS. The upstream boilerplate merged DB rows with local
 * MDX; that branch is gone along with the admin UI (see docs/DECISIONS.md
 * D-004). Content review happens in pull requests instead.
 */

export const getBlogPostsFn = createServerFn()
  .inputValidator((data: { locale: string; limit?: number }) => data)
  .handler(async ({ data }): Promise<BlogPost[]> => {
    // Index listing shows reviewed posts only. A draft stays reachable at
    // its own URL so it can be read and corrected.
    const posts = publishedPosts(data.locale);
    return data.limit ? posts.slice(0, data.limit) : posts;
  });

/**
 * Single post by slug. Returns meta only — the route component resolves the
 * MDX Content from the bundled glob map, because components don't serialize
 * across the server-function boundary.
 */
export const getBlogPostFn = createServerFn()
  .inputValidator((data: { slug: string; locale: string }) => data)
  .handler(async ({ data }): Promise<BlogPostDetail | null> => {
    const resolved = resolveLocalPost(data.slug, data.locale);
    if (!resolved) return null;
    const { meta } = resolved.mod;
    return {
      slug: data.slug,
      title: meta.title,
      description: meta.description,
      seoTitle: meta.seo_title,
      seoDescription: meta.seo_description,
      contentLocale: resolved.locale,
      image: meta.image,
      createdAt: new Date(meta.created_at).toISOString(),
      updatedAt: new Date(meta.updated_at ?? meta.created_at).toISOString(),
      authorName: meta.author_name,
      authorImage: meta.author_image,
      draft: meta.draft ?? false,
      source: 'local',
    };
  });
