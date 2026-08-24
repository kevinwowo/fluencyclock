import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { publishedPosts } from '@/content/posts';

/**
 * The legal pages arrived from the boilerplate describing a SaaS: user
 * accounts, billing periods, refunds, and "Payment Information — billing
 * details handled by trusted third-party payment processors". None of that
 * exists here, and the two things that do happen — outbound click logging and
 * the mailing list — went unmentioned. That is a privacy policy which is both
 * false and incomplete, and it survived every green test run because nothing
 * ever read these files.
 *
 * These tests read them. The residue check is the same idea as the ShipAny
 * branding sweep in docs/MISTAKES.md M-013: deleting a feature does not delete
 * the page that described it.
 */

const dir = join(process.cwd(), 'src/content/pages');
const read = (f: string) => readFileSync(join(dir, f), 'utf8');

const LEGAL = [
  'privacy-policy.en.mdx',
  'privacy-policy.zh.mdx',
  'terms-of-service.en.mdx',
  'terms-of-service.zh.mdx',
];

/**
 * Vocabulary from a product this site is not. Each term describes a capability
 * that was deleted with the SaaS modules, so its presence means the page is
 * describing something that cannot happen.
 *
 * Matched outside MDX comments — the comments deliberately name what was
 * removed, and stripping them first is what lets them say so.
 */
const SAAS_RESIDUE = [
  'software-as-a-service',
  'billing information',
  'billing period',
  'refund policy',
  'account settings',
  'account credentials',
  'payment processor',
  '账单信息',
  '账单周期',
  '退款政策',
  '账户设置',
];

function withoutComments(src: string): string {
  return src.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
}

describe('legal pages describe this site', () => {
  it('carries no vocabulary from the SaaS boilerplate', () => {
    for (const file of LEGAL) {
      const body = withoutComments(read(file)).toLowerCase();
      for (const term of SAAS_RESIDUE) {
        expect(body, `${file} mentions "${term}"`).not.toContain(
          term.toLowerCase()
        );
      }
    }
  });

  it('discloses the affiliate relationship on both legal pages', () => {
    // An affiliate site whose legal pages do not mention affiliate links is
    // the specific omission FTC guidance is about.
    for (const file of LEGAL) {
      const body = withoutComments(read(file));
      expect(body, `${file} omits affiliate disclosure`).toMatch(
        /affiliate|commission|联盟|佣金/i
      );
    }
  });

  it('says what is actually stored, in the privacy policy', () => {
    for (const file of LEGAL.filter((f) => f.startsWith('privacy'))) {
      const body = withoutComments(read(file));
      // The two tables in src/config/db/schema.ts. If a third is added, the
      // policy has to grow with it.
      expect(body, `${file} does not mention click logging`).toMatch(
        /outbound click|出站点击/i
      );
      expect(body, `${file} does not mention the mailing list`).toMatch(
        /email address|邮箱地址/i
      );
      // No IP storage is a claim worth keeping true — schema.ts has no column
      // for one, and this fails loudly if the policy stops saying so.
      expect(body, `${file} drops the no-IP statement`).toMatch(
        /no ip address|不存储 ip|不包含.{0,4}ip/i
      );
    }
  });

  it('discloses AdSense without reviving contradictory no-ad claims', () => {
    for (const file of LEGAL.filter((f) => f.startsWith('privacy'))) {
      const body = withoutComments(read(file));
      expect(body, `${file} omits Google AdSense`).toMatch(/Google AdSense/i);
      expect(body, `${file} omits advertising cookie disclosure`).toMatch(
        /advertising.{0,30}cookies|广告.{0,12}cookie/is
      );
      expect(body, `${file} omits consent controls`).toMatch(
        /Google-certified consent platform|Google 认证的同意管理平台/i
      );
      expect(body, `${file} still promises that no ad technology runs`).not.toMatch(
        /No analytics or advertising trackers|没有分析或广告追踪|No third-party scripts run|不运行任何第三方脚本/i
      );
    }
  });

  it('promises no learning outcome', () => {
    // CLAUDE.md forbids claiming any method has a guaranteed effect.
    for (const file of LEGAL) {
      const body = withoutComments(read(file));
      expect(body, `${file} contains a guarantee`).not.toMatch(
        /we guarantee|guaranteed results|保证.{0,6}(达到|学会|效果)/i
      );
    }
  });

  it('dates both languages of a page together', () => {
    // A stale zh date next to a rewritten en page means one was edited alone.
    for (const base of ['privacy-policy', 'terms-of-service']) {
      const dates = ['en', 'zh'].map((loc) => {
        const m = read(`${base}.${loc}.mdx`).match(
          /updated_at:\s*'(\d{4}-\d{2}-\d{2})'/
        );
        return m?.[1];
      });
      expect(dates[0], `${base} en has no updated_at`).toBeDefined();
      expect(dates[1], `${base} zh drifted from en`).toBe(dates[0]);
    }
  });
});

describe('the blog does not advertise itself while empty', () => {
  // An index page reading "No posts yet" should not be in the nav, the footer,
  // or the sitemap. All four places gate on the same count, so these tests
  // only have to check the gate is still wired.
  //
  // The count is *published* posts, not files on disk. A blog holding nothing
  // but unreviewed drafts is as empty as one holding nothing, and gating on
  // the file count would have advertised it.
  const gated = (file: string) =>
    readFileSync(join(process.cwd(), file), 'utf8');

  it('gates the header link on there being reviewed posts', () => {
    expect(gated('src/blocks/header.tsx')).toMatch(
      /publishedPosts\(\)\.length[\s\S]{0,80}\/blog/
    );
  });

  it('gates the footer link on there being reviewed posts', () => {
    expect(gated('src/blocks/footer.tsx')).toMatch(
      /publishedPosts\(\)\.length[\s\S]{0,120}\/blog/
    );
  });

  it('gates the sitemap entry on there being reviewed posts', () => {
    expect(gated('src/routes/sitemap[.]xml.ts')).toMatch(
      /publishedPosts\([^)]*\)\.length \? \['\/blog'\]/
    );
  });

  it('noindexes the index when nothing is published', () => {
    if (publishedPosts().length) return;
    expect(gated('src/routes/blog/index.tsx')).toMatch(
      /publishedPosts\(\)\.length[\s\S]{0,200}noindex/
    );
  });
});
