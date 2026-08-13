/**
 * Who publishes this.
 *
 * A site that puts hour figures in front of people has to say who is behind
 * them. Google's guidance on this is not subtle and it is also just true: an
 * unattributed estimate is worth less than an attributed one, because there
 * is nobody to be wrong.
 *
 * Everything here must be verifiable. Do not add credentials, years of
 * experience, or languages spoken unless they are real — an inflated byline
 * is worse than a thin one.
 */
export const AUTHOR = {
  /** Stable entity identifier used across WebSite, Article and About schema. */
  id: '/about#kevin-fan',
  name: 'Kevin Fan',
  /** Rendered as the byline on articles. */
  role: 'Built and maintains FluencyClock',
  /**
   * One line, shown under articles and in the Article schema's author field.
   *
   * Kept to what is checkable, and deliberately not padded into a polyglot
   * claim. One language taken all the way is a stronger credential for a site
   * that estimates how long that takes than a list of languages sampled — and
   * a reader can assess the English by reading it, which is not true of any
   * claim we could make about a language they do not share.
   */
  bio:
    'Native Mandarin speaker who learned English as a second language — the ' +
    'same pairing this site prices at 2,200 hours, done from the far side. ' +
    'Builds and maintains the estimate model and every page on it.',
  url: '/about',
  /**
   * Where privacy and correction requests actually arrive.
   *
   * A privacy policy promising access and deletion with no route to ask is
   * not a policy. This is the single source — the legal pages and the About
   * page all read it, so changing the address is one edit rather than five
   * files quietly drifting apart.
   *
   * It must be a real, monitored inbox. GDPR and CCPA requests have response
   * deadlines that start when the message is sent, not when it is read.
   */
  email: 'kevin.fan@large.net',
} as const;

export const PUBLISHER = {
  name: 'FluencyClock',
  id: '/#organization',
  url: '/',
  logo: '/logo.png',
} as const;
