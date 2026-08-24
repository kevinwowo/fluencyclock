const ADSENSE_CLIENT_ID = /^ca-pub-\d{16}$/;

export function isValidAdSenseClientId(clientId: string): boolean {
  return ADSENSE_CLIENT_ID.test(clientId.trim());
}

/**
 * Connects the site to AdSense from the document head.
 *
 * This is deliberately not an ad unit. Approval should not silently turn the
 * calculator or every content page into an ad placement; those decisions are
 * made separately after consent and page-level review are in place.
 */
export function AdSenseScript({ clientId }: { clientId: string }) {
  const normalizedClientId = clientId.trim();

  if (!isValidAdSenseClientId(normalizedClientId)) return null;

  return (
    <script
      async
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${normalizedClientId}`}
    />
  );
}
