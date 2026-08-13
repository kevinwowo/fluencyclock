/**
 * ISO/model codes are not URL slugs. Keeping the mapping explicit prevents
 * links such as /how-long-to-learn/es, which look plausible but are 404s.
 * Malay intentionally has no entry: there is no reviewed Malay article yet.
 */
export const LANGUAGE_PAGE_SLUGS: Readonly<Record<string, string>> = {
  es: 'spanish',
  it: 'italian',
  pt: 'portuguese',
  ro: 'romanian',
  fr: 'french',
  nl: 'dutch',
  da: 'danish',
  no: 'norwegian',
  sv: 'swedish',
  de: 'german',
  id: 'indonesian',
  sw: 'swahili',
  ru: 'russian',
  pl: 'polish',
  cs: 'czech',
  uk: 'ukrainian',
  el: 'greek',
  he: 'hebrew',
  hi: 'hindi',
  fa: 'persian',
  tr: 'turkish',
  vi: 'vietnamese',
  th: 'thai',
  fi: 'finnish',
  hu: 'hungarian',
  tl: 'tagalog',
  zh: 'chinese',
  yue: 'cantonese',
  ja: 'japanese',
  ko: 'korean',
  ar: 'arabic',
};

export function languagePageHref(code: string): string | null {
  const slug = LANGUAGE_PAGE_SLUGS[code];
  return slug ? `/how-long-to-learn/${slug}` : null;
}
