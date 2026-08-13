import { describe, expect, it } from 'vitest';

import { MAX_EMAIL_LENGTH, checkEmail, normaliseEmail } from './email-address';

describe('normaliseEmail', () => {
  it('trims and folds case across the whole address', () => {
    expect(normaliseEmail('  Sam.Smith@Example.COM ')).toBe(
      'sam.smith@example.com'
    );
  });

  it('makes the same human one subscriber however they type it', () => {
    // The bug this exists to prevent: folding only the domain (the strict
    // RFC 5321 reading) let `Sam.Smith@…` and `SAM.SMITH@…` become two rows,
    // two copies of every mail, and two counts in the list size.
    const typings = [
      'Sam.Smith@example.com',
      'SAM.SMITH@EXAMPLE.COM',
      ' sam.smith@Example.com ',
    ];
    const normalised = new Set(typings.map(normaliseEmail));
    expect(normalised.size).toBe(1);
  });

  it('leaves a string with no @ alone apart from trimming and case', () => {
    expect(normaliseEmail('  NOPE  ')).toBe('nope');
  });
});

describe('checkEmail', () => {
  it('accepts ordinary addresses', () => {
    for (const email of [
      'a@b.co',
      'sam.smith@example.com',
      'sam+language-list@example.co.uk',
      'user_name@sub.domain.example',
    ]) {
      expect(checkEmail(email), email).toEqual({
        ok: true,
        email: normaliseEmail(email),
      });
    }
  });

  it('rejects what is structurally impossible', () => {
    expect(checkEmail('')).toEqual({ ok: false, reason: 'empty' });
    expect(checkEmail('   ')).toEqual({ ok: false, reason: 'empty' });
    expect(checkEmail(null)).toEqual({ ok: false, reason: 'empty' });
    expect(checkEmail('no-at-sign')).toEqual({
      ok: false,
      reason: 'malformed',
    });
    expect(checkEmail('no@tld')).toEqual({ ok: false, reason: 'malformed' });
    expect(checkEmail('spaces in@example.com')).toEqual({
      ok: false,
      reason: 'malformed',
    });
    expect(checkEmail('@example.com')).toEqual({
      ok: false,
      reason: 'malformed',
    });
  });

  it('rejects addresses past the RFC path limit', () => {
    const long = 'a'.repeat(MAX_EMAIL_LENGTH) + '@example.com';
    expect(checkEmail(long)).toEqual({ ok: false, reason: 'too_long' });
  });

  it('does not reject unusual but valid addresses', () => {
    // A regex strict enough to catch typos rejects real addresses far more
    // often than it helps. The confirmation email is the real test.
    for (const email of [
      'x@example.museum',
      "o'brien@example.ie",
      'a-b_c+d@ex-ample.example',
    ]) {
      expect(checkEmail(email).ok, email).toBe(true);
    }
  });
});
