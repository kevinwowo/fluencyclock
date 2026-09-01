/**
 * Pure helpers for outbound-click tracking.
 *
 * Framework-free and side-effect-free so the classification rules can be
 * tested directly — the route that uses them does I/O and cannot.
 */

/**
 * Coarse traffic source, resolved once at click time.
 *
 * Resolving on the way in rather than parsing referrer strings later matters:
 * the channel mix is the thing being decided (SEO versus Reddit, per
 * docs/PRODUCT.md), and a stored classification stays comparable even as the
 * rules below change.
 */
export type ClickSource =
  | 'organic'
  | 'reddit'
  | 'social'
  | 'referral'
  | 'internal'
  | 'direct';

const SEARCH_HOSTS = [
  'google.',
  'bing.',
  'duckduckgo.',
  'yahoo.',
  'baidu.',
  'ecosia.',
  'search.brave.',
  'startpage.',
  'yandex.',
];

const SOCIAL_HOSTS = [
  'x.com',
  'twitter.com',
  't.co',
  'facebook.com',
  'instagram.com',
  'linkedin.com',
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'pinterest.',
  'news.ycombinator.com',
];

/** Reddit gets its own bucket — it is a primary channel, not generic social. */
const REDDIT_HOSTS = ['reddit.com', 'redd.it'];

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function classifySource(
  referrer: string | null | undefined,
  ownHost?: string | null
): ClickSource {
  if (!referrer) return 'direct';

  const host = hostOf(referrer);
  if (!host) return 'direct';

  const own = ownHost?.toLowerCase().replace(/^www\./, '');
  if (own && host === own) return 'internal';

  if (REDDIT_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
    return 'reddit';
  }
  if (SEARCH_HOSTS.some((h) => host.startsWith(h) || host.includes(`.${h}`))) {
    return 'organic';
  }
  if (SOCIAL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
    return 'social';
  }
  return 'referral';
}

/** Longest value we store per free-text column. */
export const MAX_FIELD_LENGTH = 512;

/**
 * Clamp an untrusted query-string value before it reaches the database.
 * Anything arriving on /go is attacker-controllable; none of it is ever
 * rendered, but unbounded strings still make a bad row store.
 */
export function sanitiseField(
  value: string | null | undefined,
  maxLength = MAX_FIELD_LENGTH
): string {
  if (!value) return '';
  // Strip control characters, which have no legitimate use here and make
  // downstream logs and CSV exports unreadable.
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return cleaned.slice(0, maxLength);
}

/**
 * Compact fingerprint of a calculator run, stored alongside each click.
 *
 * Only the fields that define a query cluster go in — language, target level,
 * study method, budget band. Enough to answer "which kind of learner
 * converted, from which page", which is what the validation gates in
 * docs/PRODUCT.md actually require. Deliberately not a user identifier.
 */
export function buildProfileKey(parts: {
  modelVersion?: string;
  language?: string;
  target?: string;
  method?: string;
  budgetBand?: string;
}): string {
  return [
    parts.modelVersion && `model:${parts.modelVersion}`,
    parts.language && `lang:${parts.language}`,
    parts.target && `to:${parts.target}`,
    parts.method && `via:${parts.method}`,
    parts.budgetBand && `budget:${parts.budgetBand}`,
  ]
    .filter(Boolean)
    .join('|');
}
