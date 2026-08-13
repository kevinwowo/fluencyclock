import { getUuid } from './hash';

/**
 * Per-subscriber secret for the unsubscribe link.
 *
 * Two UUIDs' worth of randomness, hex, URL-safe with no encoding. Random
 * rather than derived, because a derived token needs a signing secret that
 * must then be kept stable forever — rotate it and every unsubscribe link
 * already sitting in someone's inbox stops working, which is the one failure
 * mode that turns a compliance feature into a complaint.
 *
 * The link must NOT contain the email address or the row id. An address in
 * the URL lets anyone unsubscribe anyone; a sequential id lets them walk the
 * whole list.
 */
export function generateUnsubscribeToken(): string {
  return (getUuid() + getUuid()).replace(/-/g, '');
}

/** Tokens are fixed-length hex. Reject anything else before hitting the DB. */
export function isWellFormedUnsubscribeToken(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
}

/**
 * The link to put in every email.
 *
 * CAN-SPAM requires a working opt-out in any message whose purpose is
 * commercial advertising — which is exactly what an affiliate newsletter is.
 * Promoting someone else's product does not move that obligation onto them:
 * the sender is whoever sent the message.
 */
export function unsubscribeUrl(appUrl: string, token: string): string {
  return `${appUrl}/unsubscribe?t=${token}`;
}
