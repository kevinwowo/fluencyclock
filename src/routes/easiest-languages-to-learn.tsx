import { createFileRoute } from '@tanstack/react-router';

import {
  DifficultyRanking,
  RANKINGS,
  buildRankingRows,
} from '@/components/difficulty-ranking';
import { envConfigs } from '@/config';
import { absoluteUrl, ogImageUrl, canonicalUrl } from '@/lib/urls';
import { getLocale } from '@/paraglide/runtime.js';

/**
 * The easiest languages for an English speaker, by published class hours.
 *
 * Shares its component with the hardest ranking — see
 * src/components/difficulty-ranking.tsx. Separate routes because these are
 * separate queries with separate content, not two phrasings of one.
 */

const config = RANKINGS.easiest;

function Page() {
  const { rows, url, path, subscribed } = Route.useLoaderData();
  return (
    <DifficultyRanking
      config={config}
      rows={rows}
      url={url}
      path={path}
      subscribed={subscribed}
    />
  );
}

export const Route = createFileRoute('/easiest-languages-to-learn')({
  loaderDeps: ({ search }) => ({
    subscribed: (search as { subscribed?: string })?.subscribed,
  }),
  loader: ({ deps }) => {
    const locale = getLocale();
    const path = `/easiest-languages-to-learn`;
    return {
      locale,
      path,
      url: canonicalUrl(path, locale),
      rows: buildRankingRows(config, locale),
      subscribed: deps.subscribed?.slice(0, 20),
    };
  },
  head: ({ loaderData }) => {
    const url = loaderData?.url ?? `${envConfigs.app_url}/easiest-languages-to-learn`;
    const title = `${config.title} | ${envConfigs.app_name}`;
    return {
      meta: [
        { title },
        { name: 'description', content: config.description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: config.description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: ogImageUrl('easiest') },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: Page,
});
