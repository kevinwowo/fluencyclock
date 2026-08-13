import mdx from '@mdx-js/rollup';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { defineConfig } from 'vitest/config';

/**
 * Unit tests run against a bare Vite config, not the app's.
 *
 * Loading vite.config.ts here would drag in TanStack Start, Nitro, and the
 * Paraglide plugin — which fails outright, because the generated paraglide
 * runtime does dynamic `import.meta.env` access that Vite's module runner
 * rejects outside a real build.
 *
 * That is a feature, not a workaround. Everything under test (src/lib/fsi,
 * src/lib/tracking, src/data, src/content) is deliberately framework-free;
 * needing the app plugins to test it would mean that rule had been broken.
 *
 * MDX is the one transform that does load, because scenario pages keep their
 * metadata in the same file as their prose. That is content tooling rather
 * than app framework — it turns a document into a module and knows nothing
 * about routing, rendering, or the server.
 */
export default defineConfig({
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkGfm],
      }),
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
