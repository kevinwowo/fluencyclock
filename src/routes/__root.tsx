/// <reference types="vite/client" />
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';

import { AdSenseScript } from '@/components/adsense/adsense-script';
import { GoogleAnalytics } from '@/components/analytics/google-analytics';
import { Plausible } from '@/components/analytics/plausible';
import { Toaster } from '@/components/ui/sonner';
import { envConfigs } from '@/config';
import { getQueryClient } from '@/lib/query-client';
import { ogImageUrl } from '@/lib/urls';
import { getLocale, locales, localizeUrl } from '@/paraglide/runtime.js';

import '@fontsource-variable/inter';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/700.css';
import '@fontsource/libre-baskerville/400-italic.css';
import '@/styles/globals.css';

// Analytics IDs come from build-time env rather than the database. The
// upstream boilerplate loaded them through a server function backed by a DB
// settings table; this project has no admin UI to edit them, so a round-trip
// (and a cold-start DB hit on every page) buys nothing.
const analytics = {
  gaId: envConfigs.google_analytics_id?.trim() || '',
  plausibleDomain: envConfigs.plausible_domain?.trim() || '',
  plausibleSrc: envConfigs.plausible_src?.trim() || '',
};

const adsenseClientId = envConfigs.adsense_client_id?.trim() || '';

export const Route = createRootRoute({
  head: () => {
    const appUrl = envConfigs.app_url || '';
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        // Google Search Console URL-prefix ownership. This token is designed
        // to be public and must remain in the page after verification.
        {
          name: 'google-site-verification',
          content: 'OOcODWIGsOUoDuD8inAOnJrGw6TVlrP-Gp5GAQ1ELIs',
        },
        { title: envConfigs.app_name },
        { name: 'description', content: envConfigs.app_description },
        // Social card defaults. Individual routes override title/description
        // and image; these exist so a page that forgets still shares cleanly.
        // Reddit is a primary channel and a link with no preview gets scrolled
        // past, so this is conversion plumbing, not decoration.
        { property: 'og:site_name', content: envConfigs.app_name },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: envConfigs.app_name },
        { property: 'og:description', content: envConfigs.app_description },
        { property: 'og:image', content: ogImageUrl() },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        // The boilerplate shipped its own favicon.ico and logo.png; both were
        // still byte-identical to ShipAny's until now. SVG first — every
        // browser since ~2022 takes it and it stays sharp at any size — with
        // a 32px PNG for the rest and a touch icon for iOS. No .ico: nothing
        // that still needs one is worth a 126 KB file.
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        // No hreflang here, deliberately. The root has no idea which page is
        // being rendered, so it emitted every page's alternates pointing at
        // the homepage — `localizeUrl(appUrl + '/')` is always the site root.
        // An alternate must point at the equivalent page in the other
        // language; pointing all of them at `/` is worse than none.
        //
        // Alternates now live on the three routes that actually have a
        // Chinese version, via `alternateLinks()`. The other ninety-seven
        // serve English text under /zh and emit no zh alternate at all.
      ],
    };
  },
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootComponent() {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <Outlet />
        <Toaster position="top-center" richColors />
        {analytics.gaId ? (
          <GoogleAnalytics measurementId={analytics.gaId} />
        ) : null}
        {analytics.plausibleDomain ? (
          <Plausible
            domain={analytics.plausibleDomain}
            src={analytics.plausibleSrc || undefined}
          />
        ) : null}
      </ThemeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        <HeadContent />
        {adsenseClientId ? (
          <AdSenseScript clientId={adsenseClientId} />
        ) : null}
        {/* Impact verifies publisher ownership by looking for this exact
            public meta tag on the homepage. Its verifier expects `value`
            rather than the usual `content` attribute. */}
        <meta
          name="impact-site-verification"
          {...{ value: 'a23233e0-27e6-406d-9ba9-999ffc456a48' }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-muted-foreground">Page not found</p>
      <a href="/" className="text-sm underline underline-offset-4">
        Back to home
      </a>
    </div>
  );
}
