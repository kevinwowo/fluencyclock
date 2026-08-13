import { describe, expect, it } from 'vitest';

import { parseSearch, stringifySearch } from './search-params';

/**
 * The property that matters is the round trip through a *native form*. Every
 * interactive page on this site is a plain GET form, and a checkbox group
 * submits its name once per checked box — so if the serialiser disagrees with
 * that encoding, the site's main interaction pays a redirect.
 */

describe('parseSearch', () => {
  it('turns repeated keys into an array', () => {
    expect(parseSearch('?known=es&known=fr')).toEqual({ known: ['es', 'fr'] });
  });

  it('leaves a single value as a scalar', () => {
    expect(parseSearch('?lang=pt')).toEqual({ lang: 'pt' });
  });

  it('keeps JSON semantics for scalars', () => {
    expect(parseSearch('?min=60&ok=true')).toEqual({ min: 60, ok: true });
  });

  it('still accepts a JSON-encoded array', () => {
    // Links shared before this module existed used that shape.
    expect(parseSearch('?known=%5B%22es%22%2C%22fr%22%5D')).toEqual({
      known: ['es', 'fr'],
    });
  });

  it('never throws on values that are not JSON', () => {
    // Hostile or hand-edited URLs are ordinary traffic, not an error case.
    for (const q of ['?q=[unclosed', '?q={', '?q=3.4.5', '?q=', '?q=%E4%BD%A0']) {
      expect(() => parseSearch(q)).not.toThrow();
    }
    expect(parseSearch('?q=[unclosed')).toEqual({ q: '[unclosed' });
  });
});

describe('stringifySearch', () => {
  it('writes an array back as repeated keys', () => {
    expect(stringifySearch({ known: ['es', 'fr'] })).toBe('?known=es&known=fr');
  });

  it('drops undefined rather than writing the word', () => {
    expect(stringifySearch({ a: 'x', b: undefined })).toBe('?a=x');
  });

  it('returns an empty string for empty search', () => {
    expect(stringifySearch({})).toBe('');
  });
});

describe('round trip', () => {
  it('survives what a checkbox group submits', () => {
    const submitted = '?lang=pt&known=es&known=fr&to=B2&via=tutor&min=60&days=5';
    const parsed = parseSearch(submitted);
    // Re-stringifying must produce the same query, or the router redirects.
    const params = new URLSearchParams(stringifySearch(parsed).slice(1));
    expect(params.getAll('known')).toEqual(['es', 'fr']);
    expect(params.get('lang')).toBe('pt');
    expect(params.get('min')).toBe('60');
  });

  it('survives a single-checkbox submission', () => {
    const parsed = parseSearch('?known=es');
    expect(new URLSearchParams(stringifySearch(parsed).slice(1)).getAll('known'))
      .toEqual(['es']);
  });
});
