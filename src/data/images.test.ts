import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { IMAGES, creditLine } from './images';

/**
 * An image is a sourcing claim, so it gets the same treatment as a citation.
 *
 * The failure this prevents is not legal so much as cultural: once one image
 * is on the site without a recorded licence, the next one is easier, and a
 * site whose argument is "we show our working" ends up with a folder of
 * pictures nobody can account for.
 */

const publicDir = join(process.cwd(), 'public');

describe('image registry', () => {
  it('keys every entry by its own id', () => {
    for (const [key, image] of Object.entries(IMAGES)) {
      expect(image.id, key).toBe(key);
    }
  });

  it('ships the file it points at', () => {
    for (const image of Object.values(IMAGES)) {
      const path = join(publicDir, image.file.replace(/^\//, ''));
      expect(existsSync(path), `${image.id}: ${image.file} missing`).toBe(true);
    }
  });

  it('records dimensions so nothing shifts while loading', () => {
    // The only images on the site. One unsized photograph would be the sole
    // source of layout shift on a page that otherwise ships no JS.
    for (const image of Object.values(IMAGES)) {
      expect(image.width, image.id).toBeGreaterThan(0);
      expect(image.height, image.id).toBeGreaterThan(0);
    }
  });

  it('keeps every image small enough to be worth its bytes', () => {
    // A page here is a few KB of HTML. A 2 MB photograph would be the whole
    // page weight several times over.
    for (const image of Object.values(IMAGES)) {
      const kb = statSync(join(publicDir, image.file.replace(/^\//, ''))).size / 1024;
      expect(kb, `${image.id} is ${Math.round(kb)} KB`).toBeLessThan(400);
    }
  });

  it('writes alt text that describes rather than repeats', () => {
    for (const image of Object.values(IMAGES)) {
      expect(image.alt.length, image.id).toBeGreaterThan(40);
      // Alt duplicating the caption means the screen-reader user gets the
      // commentary twice and the description never.
      expect(image.alt, image.id).not.toBe(image.caption);
    }
  });

  it('carries a licence and a verifiable source for every image', () => {
    for (const image of Object.values(IMAGES)) {
      expect(image.sourceUrl, image.id).toMatch(/^https:\/\//);
      expect(image.verifiedAt, image.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(image.credit.length, image.id).toBeGreaterThan(10);
      expect(creditLine(image), image.id).toContain(image.credit);
    }
  });

  it('holds nothing but freely licensed work', () => {
    // No "probably fine", no "found on Google". If a licence cannot be named
    // from this list, the image does not go on the site.
    for (const image of Object.values(IMAGES)) {
      expect(['cc0', 'public-domain', 'own-work'], image.id).toContain(
        image.licence
      );
    }
  });
});
