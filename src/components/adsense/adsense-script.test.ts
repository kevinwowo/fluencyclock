import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import {
  AdSenseScript,
  isValidAdSenseClientId,
} from './adsense-script';

describe('AdSense site connection', () => {
  it('renders the official asynchronous head script for a valid client id', () => {
    const html = renderToStaticMarkup(
      createElement(AdSenseScript, {
        clientId: ' ca-pub-7648360268202626 ',
      })
    );

    expect(html).toContain('<script');
    expect(html).toContain('async=""');
    expect(html).toContain('crossorigin="anonymous"');
    expect(html).toContain(
      'adsbygoogle.js?client=ca-pub-7648360268202626'
    );
  });

  it('does not emit a broken script when the environment value is malformed', () => {
    expect(
      renderToStaticMarkup(
        createElement(AdSenseScript, { clientId: 'pub-wrong' })
      )
    ).toBe('');
    expect(isValidAdSenseClientId('ca-pub-7648360268202626')).toBe(true);
    expect(isValidAdSenseClientId("ca-pub-7648360268202626'")).toBe(false);
  });
});
