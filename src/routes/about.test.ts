import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * The About page is the E-E-A-T page, and CLAUDE.md is explicit that an About
 * page without a real person is a weaker signal than none — so the one thing
 * that must never happen is shipping the unfilled placeholder to a visitor.
 *
 * It also states counts about the site. Those are computed from the codebase
 * rather than typed, because a page arguing for verifiability while hardcoding
 * its own statistics is the failure it complains about elsewhere.
 */

const src = readFileSync(join(process.cwd(), 'src/routes/about.tsx'), 'utf8');

describe('the about page', () => {
  it('says what the author has actually studied', () => {
    // The section a reader weighs most, and the only part that could not be
    // written without asking. One language taken all the way, not a padded
    // list — the claim has to stay specific and stay checkable.
    expect(src).toMatch(/studied one language seriously/i);
    expect(src).toMatch(/English/);
    // No polyglot inflation. If this ever needs relaxing, the bar for the
    // replacement is that a reader could verify it.
    expect(src).not.toMatch(/fluent in (five|six|seven|eight|several|many)/i);
  });

  it('has no unfilled placeholder left', () => {
    // Was a DEV-only guarded block while the author section was pending.
    // Now filled, so the placeholder must be gone entirely rather than
    // hidden — a dev-only stub outliving its purpose is dead code that
    // reads like unfinished work to the next person in the file.
    expect(src).not.toContain('To add:');
  });


  it('computes its statistics instead of typing them', () => {
    for (const call of [
      'listMerchants()',
      'freeMerchants()',
      'listLanguages()',
      'publishedScenarios()',
      'liveTools()',
    ]) {
      expect(src, `about page does not compute ${call}`).toContain(call);
    }
  });

  it('states the limits of a one-person project', () => {
    // The claim that makes the rest credible. Removing it would leave a page
    // that only asserts strengths.
    expect(src).toMatch(/one-person project/);
    expect(src).toMatch(/judgements, not measurements|not measurements/);
  });

  it('links to its own errors', () => {
    expect(src).toContain('/blog/where-this-model-is-wrong');
  });
});
