// Generates the social cards in public/og/.
//
// Run: node scripts/build-og-images.mjs
//
// Why static files rather than an edge image service: the set is small and
// changes only when a scenario is added, so rendering on every request would
// buy nothing and cost a Worker invocation per crawl. Regenerate by hand when
// the card list below changes.
//
// Rendering uses macOS's own qlmanage + sips because this machine has no
// rsvg/PIL/cairosvg. qlmanage fits a thumbnail into a square box, so each card
// is authored on a 1200x1200 canvas with the real 1200x630 artwork centred,
// then cropped back out — a straight 1200x630 SVG comes back scaled wrong.
//
// The paper grain sits at 12% opacity. Any heavier and black serif type has to
// fight it; the textures that look good alone are unreadable behind text.

import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'og');
const tmpDir = join(root, '.og-build');
const texturePath = join(root, 'assets', 'og-paper-texture.jpg');

const BRAND = 'FLUENCYCLOCK';
const INK = '#1a1a1a';
const PAPER = '#faf9f7';
const MUTED = '#6b6560';

/** Cards to render. `out` is the filename under public/og/. */
const CARDS = [
  {
    out: 'default.jpg',
    eyebrow: BRAND,
    lines: ['How long a language', 'really takes.'],
    sub: [
      'FSI class-hour data, adjusted for your target level,',
      'the languages you speak, and how you actually study.',
    ],
  },
  {
    out: 'chinese.jpg',
    eyebrow: 'MANDARIN CHINESE',
    stat: '2,200',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long to learn', 'Chinese (Mandarin)?'],
    sub: ["FSI's hardest band — four times Spanish."],
  },
  {
    out: 'spanish.jpg',
    eyebrow: 'SPANISH',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Spanish?'],
    sub: ["FSI's easiest band — a quarter of Mandarin."],
  },
  {
    out: 'japanese.jpg',
    eyebrow: 'JAPANESE',
    stat: '2,500',
    statLabel: 'estimated class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Japanese?'],
    sub: ['FSI marks it harder than the rest of its band.'],
  },
  {
    out: 'korean.jpg',
    eyebrow: 'KOREAN',
    stat: '2,200',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Korean?'],
    sub: ['The alphabet takes an afternoon. Nothing else does.'],
  },
  {
    out: 'french.jpg',
    eyebrow: 'FRENCH',
    stat: '750',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn French?'],
    sub: ['Reading comes fast. Listening does not.'],
  },
  {
    out: 'italian.jpg',
    eyebrow: 'ITALIAN',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Italian?'],
    sub: ['Easy to say. Harder to find enough of.'],
  },
  {
    out: 'portuguese.jpg',
    eyebrow: 'PORTUGUESE',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Portuguese?'],
    sub: ['Brazilian or European changes the answer.'],
  },
  {
    out: 'russian.jpg',
    eyebrow: 'RUSSIAN',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Russian?'],
    sub: ['Cyrillic is a week. Aspect is years.'],
  },
  {
    out: 'arabic.jpg',
    eyebrow: 'ARABIC',
    stat: '2,200',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Arabic?'],
    sub: ['First decide which Arabic you mean.'],
  },
  {
    out: 'hardest.jpg',
    eyebrow: 'FSI CLASS HOURS',
    stat: '2,200',
    statLabel: 'for Mandarin, Japanese, Korean and Arabic',
    lines: ['The hardest languages', 'to learn.'],
    sub: ['Ranked by published data, not opinion.'],
  },
  {
    out: 'easiest.jpg',
    eyebrow: 'FSI CLASS HOURS',
    stat: '600',
    statLabel: 'for Spanish — the floor of the easiest band',
    lines: ['The easiest languages', 'to learn.'],
    sub: ['And why the gap between them is smaller than you think.'],
  },
  {
    out: 'german.jpg',
    eyebrow: 'GERMAN',
    stat: '900',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn German?'],
    sub: ['Familiar words, unfamiliar sentences.'],
  },
  {
    out: 'dutch.jpg',
    eyebrow: 'DUTCH',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Dutch?'],
    sub: ['Easy language. Hard to get anyone to speak it to you.'],
  },
  {
    out: 'greek.jpg',
    eyebrow: 'GREEK',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Greek?'],
    sub: ['You know hundreds of Greek words. Not the useful ones.'],
  },
  {
    // Blog cards. Same generator as the scenario cards deliberately: a post
    // needs a lead image and a social card, and one generated typographic
    // card is both, with no licence to track and no stock photograph.
    out: 'ten-thousand-hours.jpg',
    eyebrow: 'THE 10,000-HOUR RULE',
    stat: '7,410',
    statLabel: 'hours — what the study actually reported',
    lines: ['The 10,000-hour rule', 'was never 10,000 hours.'],
    sub: ['And in 2019 it failed to replicate.'],
  },
  {
    out: 'fifteen-minutes-a-day.jpg',
    eyebrow: 'FIFTEEN MINUTES A DAY',
    stat: '91',
    statLabel: 'hours a year — the entire input',
    lines: ['What fifteen minutes', 'a day actually gets you.'],
    sub: ['Five years to B1 Spanish. One year does not finish A1.'],
  },
  {
    out: 'app-only-ceiling.jpg',
    eyebrow: 'APP-ONLY STUDY',
    stat: 'B1',
    statLabel: 'where the model puts the ceiling',
    lines: ['Where a language app', 'actually stops.'],
    sub: ['Nothing in an app corrects a sentence you invented.'],
  },
  {
    out: 'fsi-category-confusion.jpg',
    eyebrow: 'FSI CATEGORIES',
    stat: 'IV / V',
    statLabel: 'two schemes, same band, same language',
    lines: ['Is Japanese Category IV', 'or Category V?'],
    sub: ['Both. Which is why the number alone is unusable.'],
  },
  {
    out: 'japanese-vs-chinese-difficulty.jpg',
    eyebrow: 'JAPANESE VS CHINESE',
    stat: '2,200',
    statLabel: 'FSI class hours — for both of them',
    lines: ['Same band.', 'Only one has an asterisk.'],
    sub: ['And the asterisk comes with no second number.'],
  },
  {
    out: 'fluent-has-no-definition.jpg',
    eyebrow: 'THE WORD "FLUENT"',
    stat: '4×',
    statLabel: 'between A2 and C1 — the gap the word hides',
    lines: ['"Fluent" is not a level.'],
    sub: ['Which is why two honest sources differ fourfold.'],
  },
  {
    out: 'no-ilr-cefr-crosswalk.jpg',
    eyebrow: 'ILR AND CEFR',
    stat: '0',
    statLabel: 'official conversion tables between them',
    lines: ['Every hours-to-CEFR figure', 'passes through a guess.'],
    sub: ['Published academic tables disagree by a full level.'],
  },
  {
    out: 'writing-system-is-the-small-part.jpg',
    eyebrow: 'WRITING SYSTEMS',
    stat: '1.8%',
    statLabel: 'of Korean, on a deliberately generous estimate',
    lines: ['The alphabet is the', 'smallest part.'],
    sub: ['It is just the only part you can see before you start.'],
  },
  {
    out: 'why-self-study-stalls.jpg',
    eyebrow: 'STUDYING ALONE',
    stat: '1.25→1.7',
    statLabel: 'the self-study penalty, A1 to C1',
    lines: ['The penalty is not', 'a constant.'],
    sub: ['It grows where recall turns into production.'],
  },
  {
    out: 'hsk-cefr-dispute.jpg',
    eyebrow: 'HSK AND CEFR',
    stat: 'B2–C1',
    statLabel: 'where teachers place the old HSK 6, not C2',
    lines: ['HSK 6 is not C2,', 'whatever the table says.'],
    sub: ['An exam board cannot certify its own alignment.'],
  },
  {
    out: 'cefr-levels-explained.jpg',
    eyebrow: 'THE CEFR LEVELS',
    stat: 'A1–C2',
    statLabel: 'six levels, and zero published study hours',
    lines: ['What A1 to C2 mean —', 'and what they refuse to say.'],
    sub: ['Each level costs about as much as everything before it.'],
  },
  {
    out: 'dutch-easiest-and-hardest.jpg',
    eyebrow: 'DUTCH',
    stat: '600',
    statLabel: 'FSI class hours — the same as Spanish',
    lines: ['Easiest to learn.', 'Hardest to practise.'],
    sub: ['They will hear your accent and switch to English.'],
  },
  {
    out: 'the-free-route.jpg',
    eyebrow: 'THE FREE ROUTE',
    stat: 'B1',
    statLabel: 'roughly where spending nothing stops working',
    lines: ['How far the free', 'route actually goes.'],
    sub: ['What money buys above B1 is a person, not an app.'],
  },
  {
    out: 'buy-once-or-subscribe.jpg',
    eyebrow: 'ONE-OFF VS SUBSCRIPTION',
    stat: '19',
    statLabel: 'months to break even — inside the project',
    lines: ['A $260 course is cheaper', 'than $14 a month.'],
    sub: ['Eventually. And the project is longer than eventually.'],
  },
  {
    out: 'fsi-600-hours-misquoted.jpg',
    eyebrow: 'THE 600-HOUR FIGURE',
    stat: '3.7×',
    statLabel: 'Mandarin over Spanish — the part that survives',
    lines: ['FSI does say 600 hours.', 'It does not mean that.'],
    sub: ['Class hours, full-time, to professional proficiency.'],
  },
  {
    out: 'listening-is-the-time-sink.jpg',
    eyebrow: 'LISTENING',
    stat: '0',
    statLabel: 'methods left when you remove it — no immersion',
    lines: ['Listening is where', 'the hours go.'],
    sub: ['Latin is the natural experiment, and it shows.'],
  },
  {
    out: 'related-language-head-start.jpg',
    eyebrow: 'WHAT YOU ALREADY SPEAK',
    stat: '30% / 0%',
    statLabel: 'Spanish→Portuguese, and Spanish→Japanese',
    lines: ['"It helps" is true', 'and useless.'],
    sub: ['One of these is a third of the project. One is nothing.'],
  },
  {
    out: 'where-this-model-is-wrong.jpg',
    eyebrow: 'OUR OWN ERRATA',
    stat: '1,782',
    statLabel: 'hours this model once returned for A2 Chinese',
    lines: ['Where this model', 'is wrong.'],
    sub: ['Three of the four passed a full green test suite.'],
  },
  {
    out: 'immersion-how-much-faster.jpg',
    eyebrow: 'LIVING IN-COUNTRY',
    stat: '0.75×',
    statLabel: 'at C1 — the only method that improves',
    lines: ['Immersion gets better', 'as you improve.'],
    sub: ['Which is why arriving as a beginner disappoints people.'],
  },
  {
    out: 'how-many-words-fluent.jpg',
    eyebrow: 'HOW MANY WORDS',
    stat: '8–9,000',
    statLabel: 'word families to read English unassisted',
    lines: ['The 3,000-word claim', 'measures something else.'],
    sub: ['95% coverage is one unknown word per line.'],
  },
  {
    out: 'adults-vs-children.jpg',
    eyebrow: 'AGE AND LANGUAGE',
    stat: '1978',
    statLabel: 'the Dutch study everything is measured against',
    lines: ['Adults learn faster —', 'for the first year.'],
    sub: ['The youngest children were the slowest group.'],
  },
  {
    out: 'duolingo-34-hours.jpg',
    eyebrow: 'THE 34-HOUR CLAIM',
    stat: '26–49',
    statLabel: 'hours — the range the average hides',
    lines: ['"34 hours equals', 'a semester", read carefully.'],
    sub: ['The endpoint measured is a placement-test threshold.'],
  },
  {
    out: 'hardest-language-lists-disagree.jpg',
    eyebrow: 'HARDEST-LANGUAGE LISTS',
    stat: '4',
    statLabel: 'steps in the published data — not a ranking',
    lines: ['Every list disagrees', 'with every other one.'],
    sub: ['Because ranking inside a band means inventing an order.'],
  },
  {
    out: 'what-unreachable-means.jpg',
    eyebrow: 'WHEN THE ANSWER IS NO',
    stat: '1,292',
    statLabel: 'hours to a level that does not arrive',
    lines: ['What it means when', 'a calculator says no.'],
    sub: ['A long project and an impossible one look identical as numbers.'],
  },
  {
    out: 'two-languages-at-once.jpg',
    eyebrow: 'TWO AT ONCE',
    stat: '920',
    statLabel: 'hours for Spanish and Italian — no discount',
    lines: ['What the model can', 'and cannot tell you.'],
    sub: ['Interference is real and has no published coefficient.'],
  },
  {
    out: 'cantonese-is-not-a-dialect.jpg',
    eyebrow: 'MANDARIN AND CANTONESE',
    stat: '2,200',
    statLabel: 'class hours — each, separately',
    lines: ['Two languages,', 'two full price tags.'],
    sub: ['Shared writing. Not mutually intelligible when spoken.'],
  },
  {
    out: 'arabic-which-arabic.jpg',
    eyebrow: 'WHICH ARABIC',
    stat: '2,200',
    statLabel: 'hours — but for which Arabic?',
    lines: ['The Arabic you buy is', 'nobody\u2019s native language.'],
    sub: ['Decide before the hours, not seven hundred in.'],
  },
  {
    out: 'streaks-measure-the-wrong-thing.jpg',
    eyebrow: 'STREAKS',
    stat: '250',
    statLabel: 'hours in a 1,000-day streak, at 15 min/day',
    lines: ['A 1,000-day streak', 'is 250 hours.'],
    sub: ['It measures showing up. That is the hard part.'],
  },
  {
    out: 'plateau-is-the-shape.jpg',
    eyebrow: 'THE PLATEAU',
    stat: '2×',
    statLabel: 'each level costs what all the earlier ones did',
    lines: ['The plateau is', 'the shape of the curve.'],
    sub: ['It arrives on schedule, for everyone.'],
  },
  {
    out: 'what-a-tutor-actually-buys.jpg',
    eyebrow: 'PAYING FOR A TUTOR',
    stat: '19→62%',
    statLabel: 'what studying alone costs, A1 to C1',
    lines: ['The cheapest tutor hour', 'is the one you buy last.'],
    sub: ['Most people spend it in exactly the wrong order.'],
  },
  {
    // Same as sign-language: no stat, because there is no figure.
    out: 'latin.jpg',
    eyebrow: 'LATIN',
    lines: ['How long does it', 'take to learn Latin?'],
    sub: [
      'No institution publishes an hour figure, because almost',
      'nobody is trying to do the same thing with it.',
    ],
  },
  {
    out: 'polish.jpg',
    eyebrow: 'POLISH',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Polish?'],
    sub: ['The alphabet is free. The sibilants are not.'],
  },
  {
    out: 'turkish.jpg',
    eyebrow: 'TURKISH',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Turkish?'],
    sub: ['Almost no exceptions. Still twice Spanish.'],
  },
  {
    out: 'hebrew.jpg',
    eyebrow: 'HEBREW',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Hebrew?'],
    sub: ['Real text leaves the vowels out.'],
  },
  {
    out: 'vietnamese.jpg',
    eyebrow: 'VIETNAMESE',
    stat: '1,265',
    statLabel: 'estimated class hours — FSI marks it harder',
    lines: ['How long does it', 'take to learn Vietnamese?'],
    sub: ['Simplest grammar here. All the cost is in the sounds.'],
  },
  {
    out: 'swedish.jpg',
    eyebrow: 'SWEDISH',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Swedish?'],
    sub: ['One language, most of three reading languages.'],
  },
  {
    out: 'norwegian.jpg',
    eyebrow: 'NORWEGIAN',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Norwegian?'],
    sub: ['Two written standards. Pick Bokmål and move on.'],
  },
  {
    out: 'danish.jpg',
    eyebrow: 'DANISH',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Danish?'],
    sub: ['Easiest to read here. Hardest in its band to hear.'],
  },
  {
    out: 'thai.jpg',
    eyebrow: 'THAI',
    stat: '1,265',
    statLabel: 'estimated class hours — FSI marks it harder',
    lines: ['How long does it', 'take to learn Thai?'],
    sub: ['Free grammar. 44 consonants and no spaces.'],
  },
  {
    out: 'hindi.jpg',
    eyebrow: 'HINDI',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Hindi?'],
    sub: ['A relative of English you cannot recognise.'],
  },
  {
    out: 'finnish.jpg',
    eyebrow: 'FINNISH',
    stat: '1,265',
    statLabel: 'estimated class hours — FSI marks it harder',
    lines: ['How long does it', 'take to learn Finnish?'],
    sub: ['Fifteen cases is not the hard part.'],
  },
  {
    out: 'hungarian.jpg',
    eyebrow: 'HUNGARIAN',
    stat: '1,265',
    statLabel: 'estimated class hours — FSI marks it harder',
    lines: ['How long does it', 'take to learn Hungarian?'],
    sub: ['An island in the middle of Europe.'],
  },
  {
    out: 'czech.jpg',
    eyebrow: 'CZECH',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Czech?'],
    sub: ['Spoken Czech is not the Czech you were taught.'],
  },
  {
    out: 'ukrainian.jpg',
    eyebrow: 'UKRAINIAN',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Ukrainian?'],
    sub: ['Its own language, priced separately from Russian.'],
  },
  {
    out: 'romanian.jpg',
    eyebrow: 'ROMANIAN',
    stat: '600',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Romanian?'],
    sub: ['The Romance language that kept its cases.'],
  },
  {
    out: 'indonesian.jpg',
    eyebrow: 'INDONESIAN',
    stat: '900',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Indonesian?'],
    sub: ['Easiest start here. The bill arrives later.'],
  },
  {
    out: 'cantonese.jpg',
    eyebrow: 'CANTONESE',
    stat: '2,200',
    statLabel: 'FSI class hours — listed separately from Mandarin',
    lines: ['How long does it', 'take to learn Cantonese?'],
    sub: ['Six tones, and reading will not build your speech.'],
  },
  {
    out: 'persian.jpg',
    eyebrow: 'PERSIAN',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Persian?'],
    sub: ['No gender, no cases. The script omits the vowels.'],
  },
  {
    out: 'swahili.jpg',
    eyebrow: 'SWAHILI',
    stat: '900',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Swahili?'],
    sub: ['No tones. More than a dozen noun classes.'],
  },
  {
    out: 'tagalog.jpg',
    eyebrow: 'TAGALOG',
    stat: '1,100',
    statLabel: 'FSI class hours to professional proficiency',
    lines: ['How long does it', 'take to learn Tagalog?'],
    sub: ['Familiar words. The verb reorganises the sentence.'],
  },
  {
    // No stat, deliberately. FSI publishes no figure for ASL, and a card with
    // a number on it would undercut the page it links to.
    out: 'sign-language.jpg',
    eyebrow: 'AMERICAN SIGN LANGUAGE',
    lines: ['How long to learn', 'sign language?'],
    sub: [
      'There is no authoritative figure — FSI does not teach ASL,',
      'and the pages quoting you a number are citing nothing.',
    ],
  },
];

function textureDataUri() {
  try {
    return `data:image/jpeg;base64,${readFileSync(texturePath).toString('base64')}`;
  } catch {
    console.warn('[og] no texture at assets/, rendering flat');
    return null;
  }
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function svgFor(card, texture) {
  const grain = texture
    ? `<image href="${texture}" x="0" y="0" width="1200" height="630"
             preserveAspectRatio="xMidYMid slice" opacity="0.12"/>`
    : '';

  // Two layouts: a stat card when there is a headline number, else type only.
  const body = card.stat
    ? `
    <text x="80" y="118" font-family="Georgia, serif" font-size="26" fill="${MUTED}" letter-spacing="7">${escapeXml(card.eyebrow)}</text>
    <text x="80" y="286" font-family="Georgia, serif" font-size="150" fill="${INK}">${escapeXml(card.stat)}</text>
    <text x="80" y="336" font-family="Helvetica, Arial, sans-serif" font-size="25" fill="${MUTED}">${escapeXml(card.statLabel)}</text>
    <rect x="80" y="382" width="72" height="3" fill="${INK}"/>
    ${card.lines
      .map(
        (l, i) =>
          `<text x="80" y="${446 + i * 54}" font-family="Georgia, serif" font-size="46" fill="${INK}">${escapeXml(l)}</text>`
      )
      .join('\n    ')}
    ${card.sub
      .map(
        (l, i) =>
          `<text x="80" y="${566 + i * 38}" font-family="Helvetica, Arial, sans-serif" font-size="25" fill="${MUTED}">${escapeXml(l)}</text>`
      )
      .join('\n    ')}`
    : `
    <text x="80" y="128" font-family="Georgia, serif" font-size="28" fill="${MUTED}" letter-spacing="7">${escapeXml(card.eyebrow)}</text>
    ${card.lines
      .map(
        (l, i) =>
          `<text x="80" y="${268 + i * 88}" font-family="Georgia, serif" font-size="76" fill="${INK}">${escapeXml(l)}</text>`
      )
      .join('\n    ')}
    ${card.sub
      .map(
        (l, i) =>
          `<text x="80" y="${466 + i * 42}" font-family="Helvetica, Arial, sans-serif" font-size="27" fill="${MUTED}">${escapeXml(l)}</text>`
      )
      .join('\n    ')}
    <rect x="80" y="556" width="72" height="3" fill="${INK}"/>`;

  // 1200x1200 canvas, artwork centred in the middle 630px band — see the note
  // at the top about how qlmanage scales.
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="1200" viewBox="0 0 1200 1200">
  <rect width="1200" height="1200" fill="#ffffff"/>
  <g transform="translate(0,285)">
    <rect width="1200" height="630" fill="${PAPER}"/>
    ${grain}
    <rect x="0" y="0" width="1200" height="7" fill="${INK}"/>
    ${body}
  </g>
</svg>`;
}

function render(card, texture) {
  const svgPath = join(tmpDir, `${card.out}.svg`);
  writeFileSync(svgPath, svgFor(card, texture));

  execFileSync('qlmanage', ['-t', '-s', '1200', '-o', tmpDir, svgPath], {
    stdio: 'ignore',
  });

  const rendered = join(tmpDir, `${card.out}.svg.png`);
  const cropped = join(tmpDir, `${card.out}.cropped.png`);
  copyFileSync(rendered, cropped);
  execFileSync('sips', ['-c', '630', '1200', cropped], { stdio: 'ignore' });

  // JPEG, not PNG. qlmanage emits ~1 MB 24-bit PNGs; these cards are flat
  // colour plus grain, so JPEG at 80 lands under 150 KB with no visible
  // difference — and crawlers fetch this on every share.
  const target = join(outDir, card.out);
  execFileSync(
    'sips',
    ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', cropped, '--out', target],
    { stdio: 'ignore' }
  );
  const kb = Math.round(statSync(target).size / 1024);
  console.log(`[og] ${card.out} — ${kb} KB`);
}

mkdirSync(outDir, { recursive: true });
rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(tmpDir, { recursive: true });

const texture = textureDataUri();
for (const card of CARDS) render(card, texture);

rmSync(tmpDir, { recursive: true, force: true });
console.log(`[og] ${CARDS.length} cards written to public/og/`);
