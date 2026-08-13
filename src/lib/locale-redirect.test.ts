import { describe, expect, it } from 'vitest';

import { untranslatedLocaleRedirect } from './locale-redirect';

describe('untranslated Chinese route handling', () => {
  it('redirects English-only content and preserves its query', () => {
    const response = untranslatedLocaleRedirect(
      new Request('https://fluencyclock.com/zh/how-long-to-learn/spanish?from=test')
    );
    expect(response?.status).toBe(302);
    expect(response?.headers.get('location')).toBe(
      'https://fluencyclock.com/how-long-to-learn/spanish?from=test'
    );
  });

  it('keeps genuine Chinese pages', () => {
    expect(
      untranslatedLocaleRedirect(
        new Request('https://fluencyclock.com/zh/privacy-policy')
      )
    ).toBeNull();
  });

  it('does not touch English paths', () => {
    expect(
      untranslatedLocaleRedirect(
        new Request('https://fluencyclock.com/how-long-to-learn/spanish')
      )
    ).toBeNull();
  });
});
