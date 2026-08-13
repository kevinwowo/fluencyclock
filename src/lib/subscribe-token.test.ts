import { describe, expect, it } from 'vitest';

import {
  generateUnsubscribeToken,
  isWellFormedUnsubscribeToken,
  unsubscribeUrl,
} from './subscribe-token';

describe('generateUnsubscribeToken', () => {
  it('produces a URL-safe fixed-length hex token', () => {
    const token = generateUnsubscribeToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(encodeURIComponent(token)).toBe(token);
  });

  it('does not repeat', () => {
    const tokens = new Set(
      Array.from({ length: 500 }, () => generateUnsubscribeToken())
    );
    expect(tokens.size).toBe(500);
  });
});

describe('isWellFormedUnsubscribeToken', () => {
  it('accepts a generated token', () => {
    expect(isWellFormedUnsubscribeToken(generateUnsubscribeToken())).toBe(true);
  });

  it('rejects anything else before it can reach the database', () => {
    for (const bad of [
      '',
      null,
      undefined,
      42,
      'short',
      'g'.repeat(64), // not hex
      'a'.repeat(63),
      'a'.repeat(65),
      "' OR 1=1 --",
      'someone@example.com',
    ]) {
      expect(isWellFormedUnsubscribeToken(bad), String(bad)).toBe(false);
    }
  });
});

describe('unsubscribeUrl', () => {
  it('builds a link that leaks no identity', () => {
    const token = generateUnsubscribeToken();
    const url = unsubscribeUrl('https://example.com', token);
    expect(url).toBe(`https://example.com/unsubscribe?t=${token}`);
    // The whole point: no address, no row id, nothing enumerable.
    expect(url).not.toMatch(/@/);
  });
});
