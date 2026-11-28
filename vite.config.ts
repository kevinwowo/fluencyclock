import { paraglideVitePlugin } from '@inlang/paraglide-js';
import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import remarkGfm from 'remark-gfm';
import { defineConfig } from 'vite';

import { loadEnvFiles } from './src/lib/env';

// Populate process.env from .env.local / .env.{NODE_ENV} / .env for the
// dev server and build process (Vite only exposes VITE_* via import.meta.env;
// server code reads secrets from process.env). In production, env comes
// from the actual host/container environment.
loadEnvFiles();

// The upstream boilerplate aliased mysql2/postgres to a stub for Cloudflare
// builds — mysql2 crashes workerd at module evaluation. Both drivers are gone
// now (the DB layer is SQLite/Turso/D1 only), so there is nothing to stub.
export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    // MDX must run before the react plugin so JSX in compiled MDX gets transformed.
    //
    // remark-gfm is not optional here: plain MDX has no table support, so the
    // level/method cost tables in the scenario pages render as literal
    // pipe-delimited paragraphs without it. Also brings strikethrough,
    // autolinks, and task lists.
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkGfm],
      }),
    },
    tailwindcss(),
    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/paraglide',
      outputStructure: 'message-modules',
      cookieName: 'PARAGLIDE_LOCALE',
      strategy: ['url', 'cookie', 'baseLocale'],
      urlPatterns: [
        // API endpoints are never locale-prefixed.
        {
          pattern: '/api/:path(.*)?',
          localized: [
            ['en', '/api/:path(.*)?'],
            ['zh', '/api/:path(.*)?'],
          ],
        },
        // Bare locale homes match without a trailing-slash redirect.
        {
          pattern: '/',
          localized: [
            ['zh', '/zh'],
            ['en', '/'],
          ],
        },
        // "as-needed" prefix: zh under /zh, en (default) unprefixed.
        {
          pattern: '/:path(.*)?',
          localized: [
            ['zh', '/zh/:path(.*)?'],
            ['en', '/:path(.*)?'],
          ],
        },
      ],
    }),
    tanstackStart({
      srcDirectory: 'src',
      router: {
        routeFileIgnorePattern: '\\.test\\.',
      },
      pages: [
        { path: '/' },
        { path: '/zh' },
        { path: '/contact' },
        { path: '/editorial-policy' },
        { path: '/calculator' },
        { path: '/how-we-test' },
        { path: '/how-long-to-learn' },
        { path: '/blog' },
        { path: '/courses' },
        { path: '/compare' },
        { path: '/tools' },
      ],
      // TanStack Start owns the application route graph. Its prerenderer can
      // therefore render these pages correctly; Nitro's lower-level crawler
      // runs before Start routes are registered and sees only 404s.
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: true,
        failOnError: true,
        concurrency: 4,
        filter: ({ path }) => {
          const pathname = path.split('?')[0];
          if (/^\/(?:api|go|results|unsubscribe)(?:\/|$)/.test(pathname)) {
            return false;
          }
          // /courses/* must stay server-rendered.
          //
          // These pages forward the calculator fingerprint from /results into
          // the /go link. Prerendering bakes the HTML at build time, when no
          // request and therefore no `?p=` exists, so every visitor arriving
          // with a fingerprint got a link without one — the chain that
          // CLAUDE.md requires end to end went dead the moment prerendering
          // was switched on, silently and with every test still green.
          //
          // Without that fingerprint `outbound_clicks.profile` is empty, and
          // the validation gate in docs/PRODUCT.md — "conversions came from
          // at least two query clusters" — cannot be evaluated at all.
          //
          // Seven merchant pages rendered per request against ninety-six
          // still static is the right trade: these are the only pages where
          // the answer depends on who is asking.
          if (/^\/courses\/[^/]+$/.test(pathname)) return false;
          if (path.includes('?')) return false;
          // Every /zh/* page renders per request. The prerenderer calls the
          // app handler directly, bypassing the paraglideMiddleware wrapper
          // in src/server.ts, so getLocale() inside a loader falls back to
          // the base locale. /zh/privacy-policy and /zh/terms-of-service
          // were prerendered that way: listed in the sitemap and hreflang as
          // Chinese, served with lang="en" and not one Chinese character,
          // from launch until 2026-11-28. Server rendering goes through the
          // middleware and gets it right. /zh itself is unaffected (its
          // pattern is matched separately) and stays static.
          if (pathname.startsWith('/zh/')) return false;
          return true;
        },
      },
      sitemap: { enabled: false },
    }),
    viteReact(),
    nitro({
      routeRules: {
        '/api/**': { prerender: false },
        '/go/**': { prerender: false },
        '/results': { prerender: false },
        '/courses/**': { prerender: false },
        '/zh/**': { prerender: false },
        '/unsubscribe': { prerender: false },
      },
    }),
  ],
});
