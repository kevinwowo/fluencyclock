// GA4 (gtag.js) as native <script> tags — see analytics/plausible.tsx for
// why we avoid next/script (RSC-only emission breaks View Source + crawlers
// + delays script load until hydration). `async` keeps it off the critical
// path; GA's enhanced measurement picks up History API navigations on its
// own in App Router.
/**
 * GA4 measurement ids look like `G-XXXXXXXXXX`.
 *
 * The id is interpolated into an inline script, so a value carrying a quote
 * would produce a syntax error and take gtag down with it — silently, since a
 * broken inline script logs to a console nobody is watching in production. The
 * likely cause is a paste that grabbed surrounding characters, or someone
 * putting the old `UA-` id here. Refusing to render is louder than emitting
 * broken JS: no analytics at all is noticed, wrong analytics is not.
 */
const GA4_ID = /^G-[A-Z0-9]{4,}$/;

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  if (!measurementId) return null;
  if (!GA4_ID.test(measurementId)) {
    console.error(
      `[analytics] VITE_GOOGLE_ANALYTICS_ID is not a GA4 measurement id: ${measurementId}. Expected G-XXXXXXXXXX.`
    );
    return null;
  }
  return (
    <>
      <script
        id="ga-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        async
      />
      {/* async={true} flags this to React 19 as a hoistable resource —
          without it, React logs the "Encountered a script tag while
          rendering React component" warning and won't re-execute it on
          client navigations. */}
      <script
        id="ga-init"
        async
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`,
        }}
      />
    </>
  );
}
