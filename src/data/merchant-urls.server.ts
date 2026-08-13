/**
 * Server-only resolution of merchant destination URLs.
 *
 * Affiliate links live in environment variables, never in git (CLAUDE.md).
 * This module reads `process.env` directly rather than going through
 * `envConfigs`, so that adding a merchant does not mean editing the shared
 * config object — and so nothing here can be imported into a client bundle
 * by accident.
 */

import { getMerchant, type Merchant } from './merchants';

export type Destination = {
  url: string;
  /**
   * False when no affiliate URL was configured and the user is being sent to
   * the merchant's plain URL. The click is still logged — an unattributed
   * visit is worth knowing about, and a silently dropped one is not.
   */
  monetised: boolean;
};

function envUrl(key: string): string | undefined {
  const raw =
    typeof process !== 'undefined' && process.env
      ? process.env[key]
      : undefined;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export function resolveDestination(merchant: Merchant): Destination {
  const affiliate = merchant.urlEnvKey
    ? envUrl(merchant.urlEnvKey)
    : undefined;

  if (affiliate) return { url: affiliate, monetised: true };
  return { url: merchant.fallbackUrl, monetised: false };
}

export function resolveDestinationBySlug(slug: string): Destination | null {
  const merchant = getMerchant(slug);
  return merchant ? resolveDestination(merchant) : null;
}
