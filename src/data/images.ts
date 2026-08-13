/**
 * Licensed image registry.
 *
 * Same discipline as `src/data/sources.ts`, for the same reason: an image is a
 * claim about where it came from, and an unattributed one is an unsourced
 * claim. Every entry records the origin, the licence, and the date the licence
 * was actually checked — not remembered.
 *
 * WHAT DOES NOT BELONG HERE
 *
 * Stock photography. A smiling person holding a book beside a "learn Spanish"
 * heading is the single clearest tell of an affiliate content farm, and this
 * site's whole argument is that it is not one. Decoration that could sit on
 * any page of any site is worth less than the bytes it costs.
 *
 * WHAT DOES
 *
 * 1. Generated typographic cards — `scripts/build-og-images.mjs`. Zero
 *    licensing risk, matches the site, and doubles as the social card. This is
 *    the default for blog posts.
 * 2. Public-domain artefacts that carry information text cannot: a manuscript
 *    page, an inscription, a piece of calligraphy. These earn their weight.
 *
 * THE TEST AN IMAGE HAS TO PASS
 *
 * Not "is it on topic" — "does it prove something this page argues". Three of
 * five candidates have been rejected under it so far, which is the rate that
 * makes the standard real:
 *
 *   - Japanese cursive kana. Beautiful, and the page argues Japanese runs
 *     three scripts at once — the image shows one. It demonstrated the
 *     opposite of the claim.
 *   - Chinese clerical-script calligraphy. The page argues characters are
 *     built from repeating components, which the image may well show. Writing
 *     that caption needs the characters identified, in Qing-dynasty clerical
 *     script, and being approximately right is not the standard the rest of
 *     this site holds. Rejected for lack of confidence, not lack of relevance.
 *   - Various Greek grave stelae with figures — decorative, text incidental.
 *
 * The ones that passed each prove a specific sentence on their page: the
 * Qur'an folio shows vowels arriving as separate coloured dots, which is why
 * the Arabic page says reading is recognition; the Greek fragment shows
 * letters an English speaker already knows spelling words they cannot read.
 *
 * Note that a *script sample* is not one of these. `你好` is text — selectable,
 * translatable, scalable, free. Rendering it as an image would be worse in
 * every dimension. Only physical artefacts need photographs.
 *
 * SOURCES WHOSE TERMS WERE CHECKED (2026-08-08)
 *
 * - The Met Open Access — CC0, with a public API exposing `isPublicDomain`
 *   per object. https://www.metmuseum.org/hubs/open-access
 * - Smithsonian Open Access — CC0, 2.8M items.  https://www.si.edu/openaccess
 * - Rijksmuseum Rijksstudio — CC0.
 *
 * All three are institution-wide CC0 releases, which is why they are preferred
 * over Wikimedia Commons: there the licence is per file and frequently
 * misdeclared, so each image would need its own provenance investigation.
 */

export type ImageLicence =
  /** Creative Commons Zero — no rights reserved, attribution not required. */
  | 'cc0'
  /** Out of copyright by age. */
  | 'public-domain'
  /** Made by us. */
  | 'own-work';

export type LicensedImage = {
  id: string;
  /** Path under public/. */
  file: string;
  /**
   * Alt text. Required, and describing the image rather than restating the
   * caption — a decorative image with no useful alt text should not be here
   * at all.
   */
  alt: string;
  /** Visible caption. What it is, and why it is on this page. */
  caption: string;
  licence: ImageLicence;
  /** Holding institution or creator. Shown even when the licence waives it. */
  credit: string;
  /** Page for the original object, so a reader can verify the licence. */
  sourceUrl: string;
  /** ISO date the licence and URL were last confirmed. */
  verifiedAt: string;
  /** Intrinsic size, so layout reserves the box and nothing shifts. */
  width: number;
  height: number;
};

export const IMAGES: Record<string, LicensedImage> = {
  'arabic-quran-folio': {
    id: 'arabic-quran-folio',
    file: '/img/arabic-quran-folio.jpg',
    alt: 'A parchment page of Kufic Arabic script. The consonants are written large in brown ink; small red and green dots are scattered around and between them, marking vowels the letters themselves do not carry.',
    // Earns its place because it shows the exact thing the page argues: the
    // written form gives you consonants, and the vowels arrive by a separate
    // system — here as coloured dots, added because a Qur'an is one of the
    // few contexts where they are written at all.
    caption:
      "A Qur'an folio, late 9th–early 10th century. The brown strokes are the consonantal skeleton; the red and green dots are vowels, added in a separate system precisely because the script does not carry them. Outside a Qur'an and a textbook you get the brown and not the dots — which is why reading Arabic is recognition rather than decoding.",
    licence: 'cc0',
    credit: "Folio from a Qur'an Manuscript, late 9th–early 10th century, The Metropolitan Museum of Art",
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/448369',
    verifiedAt: '2026-08-11',
    width: 1400,
    height: 1004,
  },
  'greek-marble-inscription': {
    id: 'greek-marble-inscription',
    file: '/img/greek-marble-inscription.jpg',
    alt: 'A broken slab of grey marble incised with six lines of Greek capitals. There are no spaces between the words, no lowercase letters and no accent marks; the right side of every line is missing where the stone broke.',
    // Does two jobs at once, which is why it earns the space. It shows that an
    // English speaker already recognises half these letters, and it shows that
    // recognising them gets you nothing — the page's two arguments about the
    // alphabet and the vocabulary trap, in one photograph.
    caption:
      'A fragmentary inscription, 4th–3rd century BCE. Most English speakers can already pick out alpha, pi, sigma, theta, chi and lambda from mathematics — and can sound out the whole thing without understanding a word of it. That gap is the shape of learning Greek. Note also what is absent: no spaces, no lowercase, no accents. This is Ancient Greek, and the accent marks that distinguish modern words had not been invented yet.',
    licence: 'cc0',
    credit: 'Fragmentary marble inscription, 4th–3rd century BCE, The Metropolitan Museum of Art',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/252475',
    verifiedAt: '2026-08-11',
    width: 1400,
    height: 1148,
  },
  'latin-funerary-inscription': {
    id: 'latin-funerary-inscription',
    file: '/img/latin-funerary-inscription.jpg',
    alt: 'A rectangular marble slab carved with six lines of Latin in capital letters. Words run together with only occasional raised dots between them, several are abbreviated, and the right edge is broken away mid-line.',
    // Deliberately not a translation. The Met publishes none for this object,
    // and supplying one from my own reading would be exactly the unsourced
    // assertion the rest of this site refuses to make. What the caption says
    // instead is what is visible in the photograph — which is also the point.
    caption:
      'A Roman funerary inscription, 2nd–3rd century CE. No lowercase, no punctuation beyond the interpuncts, words abbreviated on the assumption you know the formula, and the line breaking wherever the stone ran out. Real Latin looks like this; textbook Latin does not.',
    licence: 'cc0',
    credit: 'Marble funerary inscription, 2nd–3rd century CE, The Metropolitan Museum of Art',
    sourceUrl: 'https://www.metmuseum.org/art/collection/search/256774',
    verifiedAt: '2026-08-08',
    width: 1400,
    height: 1093,
  },
};

export function getImage(id: string): LicensedImage | undefined {
  return IMAGES[id];
}

/**
 * Attribution line. CC0 waives the requirement; we print it anyway, because a
 * site that argues for showing your sources does not get to make an exception
 * when the law stops looking.
 */
export function creditLine(image: LicensedImage): string {
  const licence =
    image.licence === 'cc0'
      ? 'CC0'
      : image.licence === 'public-domain'
        ? 'public domain'
        : 'own work';
  return `${image.credit} — ${licence}`;
}
