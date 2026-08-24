// Isomorphic env access:
// - Public (client-visible) vars are VITE_-prefixed and read from
//   import.meta.env (statically injected into the client bundle by Vite).
// - Server-only vars (secrets) are read from process.env and resolve to ''
//   in the browser — they never reach the client bundle.
//
// Trimmed from the upstream boilerplate: payment (Stripe/PayPal/Alipay/
// WeChat), auth, storage, and AI keys are gone along with the modules that
// read them. Affiliate links and tracking IDs belong here or in D1 — never
// in git. See CLAUDE.md.
const metaEnv: Record<string, string | undefined> =
  (import.meta as any).env ?? {};
const procEnv: Record<string, string | undefined> =
  typeof process !== 'undefined' && process.env ? process.env : {};

const publicEnv = (key: string) => metaEnv[key] ?? procEnv[key];

export const envConfigs: Record<string, string> = {
  // App (public)
  app_url: publicEnv('VITE_APP_URL') ?? 'http://localhost:3000',
  app_name: publicEnv('VITE_APP_NAME') ?? 'FluencyClock',
  app_description:
    publicEnv('VITE_APP_DESCRIPTION') ??
    'Work out how long a language really takes — and what it costs.',
  app_logo: publicEnv('VITE_APP_LOGO') ?? '/logo.png',

  // Database
  database_url: procEnv.DATABASE_URL ?? '',
  database_auth_token: procEnv.DATABASE_AUTH_TOKEN ?? '',
  database_provider: procEnv.DATABASE_PROVIDER ?? 'postgres',
  db_schema: procEnv.DB_SCHEMA ?? 'public',
  db_singleton_enabled: procEnv.DB_SINGLETON_ENABLED ?? 'false',
  db_max_connections: procEnv.DB_MAX_CONNECTIONS ?? '1',

  // Email — Resend, used for the mailing list only (no auth emails).
  resend_api_key: procEnv.RESEND_API_KEY ?? '',
  resend_sender_email:
    procEnv.RESEND_SENDER_EMAIL ?? procEnv.RESEND_EMAIL_FROM ?? '',

  // Analytics (public). Read at build time — see src/routes/__root.tsx.
  google_analytics_id: publicEnv('VITE_GOOGLE_ANALYTICS_ID') ?? '',
  plausible_domain: publicEnv('VITE_PLAUSIBLE_DOMAIN') ?? '',
  plausible_src: publicEnv('VITE_PLAUSIBLE_SRC') ?? '',

  // AdSense site connection (public). This only loads Google's account
  // script; ad units remain absent until the site is approved and placements
  // are deliberately designed.
  adsense_client_id: publicEnv('VITE_ADSENSE_CLIENT_ID') ?? '',

  /**
   * Buy Me a Coffee page (public). Empty disables the tip link everywhere.
   *
   * A plain external link, deliberately. The boilerplate's payment modules
   * were deleted and CLAUDE.md forbids restoring them — reinstating Stripe,
   * subscriptions and a checkout to take a $5 tip would be absurd, and it
   * would put this site back in the business of handling card data. Buy Me a
   * Coffee holds the account, the payment and the payer's details; we hold a
   * URL.
   */
  buy_me_a_coffee_url: publicEnv('VITE_BUYMEACOFFEE_URL') ?? '',

  // Locale (public)
  locale: publicEnv('VITE_DEFAULT_LOCALE') ?? 'en',
};
