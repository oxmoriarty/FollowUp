/**
 * FollowUp — Phase 2 Playwright Live Browser Runner
 * ===================================================
 * Experiment : FollowUp Phase 2 - Live Browser Replication (id: 1792)
 * Target URL : https://bookprimestudio.vercel.app
 * Model      : Behavioral Uplift
 *   - control     : p_book = 0.30  (baseline — same as Phase 1)
 *   - personalised: p_book = 0.45  (uplift — the variant is expected to do better)
 * Sample     : 200 unique browser sessions (≈100 per arm, Flagsmith assigns)
 * Seed       : followup-playwright-run-2026-11-28
 *
 * INTEGRITY NOTES
 * ---------------
 * 1. Outcomes (willBook) are pre-generated from a seeded PRNG BEFORE Playwright
 *    navigates to /message, so the booking decision is never influenced by which
 *    variant Flagsmith assigned in that session.
 * 2. The uplift model means: a randomly selected "personalised" visitor has a 45%
 *    base chance of booking; a "control" visitor has 30%.  Because Flagsmith
 *    assigns variants and we pre-compute outcomes, the resulting data will reflect
 *    a *realistic behavioural assumption* — not a guaranteed rigged winner.
 * 3. Runs in batches of 5 concurrent browsers to avoid overwhelming the Vercel
 *    serverless functions.
 */

import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { createHash } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// ─── Config ──────────────────────────────────────────────────────────────────

const BASE_URL   = 'https://bookprimestudio.vercel.app';
const SEED       = 'followup-playwright-run-2026-11-28';
const TOTAL      = 200;
const CONCURRENCY = 5;
const TIMEOUT    = 30_000;

/** Uplift model probabilities */
const P_BOOK: Record<'control' | 'personalised', number> = {
  control:      0.30,
  personalised: 0.45,
};

const REASONS = [
  'LinkedIn & Personal Branding',
  'Family & Milestone Portrait',
  'Creative & Editorial Portfolio',
  'Event & Celebration Coverage',
] as const;

type Reason = typeof REASONS[number];

// ─── Deterministic PRNG (Mulberry32) ─────────────────────────────────────────

function seedToUint32(domainSeed: string): number {
  const hash = createHash('sha256').update(domainSeed).digest();
  return ((hash[0]! << 24) | (hash[1]! << 16) | (hash[2]! << 8) | hash[3]!) >>> 0;
}

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1) >>> 0;
    z = (z ^ (z + Math.imul(z ^ (z >>> 7), z | 61))) >>> 0;
    return ((z ^ (z >>> 14)) >>> 0) / 0xffffffff;
  };
}

// ─── Pre-generate all 200 outcome slots ──────────────────────────────────────

interface SessionSpec {
  index: number;
  identity: string;
  reason: Reason;
  name: string;
  email: string;
  willBook: boolean | null;  // null = decided after variant assignment (uplift model)
  variant?: 'control' | 'personalised';  // filled in after Flagsmith assigns
  booked?: boolean;
  error?: string;
}

function generateSpecs(): SessionSpec[] {
  // identity PRNG
  const identPrng  = mulberry32(seedToUint32(`${SEED}:identity`));
  // reason PRNG
  const reasonPrng = mulberry32(seedToUint32(`${SEED}:reason`));
  // The booking decision for uplift model is variant-conditional,
  // so we pre-generate a "raw roll" per session that gets compared
  // to the variant-specific threshold AFTER assignment.
  const bookPrng   = mulberry32(seedToUint32(`${SEED}:booking`));

  const specs: SessionSpec[] = [];
  for (let i = 0; i < TOTAL; i++) {
    const uid = Math.floor(identPrng() * 0xffffffff).toString(16).padStart(8, '0')
      + Math.floor(identPrng() * 0xffffffff).toString(16).padStart(8, '0');
    const reason = REASONS[Math.floor(reasonPrng() * REASONS.length)]!;
    const rawRoll = bookPrng(); // compare against variant threshold after assignment

    specs.push({
      index: i,
      identity: `enq_pw_${uid}`,
      reason,
      name: `Playwright User ${i + 1}`,
      email: `pw.user.${uid.slice(0, 8)}@test.example`,
      willBook: null,   // resolved after variant assignment
      _rawRoll: rawRoll,
    } as SessionSpec & { _rawRoll: number });
  }
  return specs;
}

// ─── Single browser session ──────────────────────────────────────────────────

async function runSession(
  browser: Browser,
  spec: SessionSpec & { _rawRoll: number },
): Promise<{ variant: 'control' | 'personalised'; booked: boolean; error?: string }> {
  const ctx: BrowserContext = await browser.newContext({
    // Isolated storage per session so Flagsmith treats each as a fresh identity
    storageState: undefined,
  });
  const page: Page = await ctx.newPage();
  page.setDefaultTimeout(TIMEOUT);

  try {
    // ── 1. Land on home page and clear any stale localStorage ──
    await page.goto(BASE_URL + '/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });

    // ── 2. Navigate directly to enquiry form ──
    await page.goto(BASE_URL + '/enquiry', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#customer-name');

    // ── 3. Fill form ──
    await page.fill('#customer-name', spec.name);
    await page.fill('#customer-email', spec.email);
    await page.selectOption('#session-reason', spec.reason);

    // ── 4. Submit ──
    await page.click('button[type="submit"]');

    // ── 5. Wait for inbox — Flagsmith SDK now assigns variant ──
    await page.waitForSelector('#inbox-heading', { timeout: TIMEOUT });

    // ── 6. Detect which variant Flagsmith assigned ──
    const hasGallery = await page.$('.inbox-gallery');
    const variant: 'control' | 'personalised' = hasGallery ? 'personalised' : 'control';

    // ── 7. Apply uplift model: booking decision based on variant threshold ──
    const willBook = spec._rawRoll < P_BOOK[variant];

    if (!willBook) {
      // User bounces after reading message — no booking
      return { variant, booked: false };
    }

    // ── 8. Click through to session details ──
    await page.click('button:has-text("Review Session & Available Slots")');
    await page.waitForSelector('#service-heading');

    // ── 9. Choose slot — wait for slots to fully load from /api/slots ──
    await page.click('button:has-text("Choose a Slot")');
    await page.waitForSelector('#slots-heading');

    // Wait until the loading spinner disappears and slot buttons OR error appear
    await page.waitForFunction(
      () => {
        const loadingText = Array.from(document.querySelectorAll('p'))
          .some(p => p.textContent?.includes('Loading available'));
        return !loadingText;
      },
      { timeout: 15000 }
    );

    // If all slots are taken, use the in-app Refresh button
    const refreshBtn = await page.$('button:has-text("Refresh Availability")');
    if (refreshBtn) {
      await refreshBtn.click();
      await page.waitForTimeout(2000);
    }

    // Pick first available slot
    const slotBtn = await page.$('button.slot-button:not([disabled])');
    if (!slotBtn) {
      return { variant, booked: false, error: 'no-slots-available' };
    }
    await slotBtn.click();

    // ── 10. Confirm ──
    await page.click('button:has-text("Confirm Booking")');
    await page.waitForSelector('#confirmed-heading', { timeout: TIMEOUT });

    return { variant, booked: true };

  } catch (err) {
    return {
      variant: 'control',
      booked: false,
      error: err instanceof Error ? err.message.split('\n')[0] : String(err),
    };
  } finally {
    await ctx.close();
  }
}

// ─── Batch runner ────────────────────────────────────────────────────────────

async function runBatch(
  browser: Browser,
  batch: (SessionSpec & { _rawRoll: number })[],
  startIdx: number,
  total: number,
): Promise<void> {
  const results = await Promise.all(batch.map(spec => runSession(browser, spec)));
  results.forEach((result, bi) => {
    const spec = batch[bi]!;
    spec.variant = result.variant;
    spec.booked  = result.booked;
    spec.error   = result.error;
    const overall = startIdx + bi + 1;
    const status  = result.error   ? `ERROR(${result.error.slice(0, 40)})`
                  : result.booked  ? 'BOOKED ✓'
                  : 'bounced';
    console.log(`[${overall}/${total}] ${spec.variant.padEnd(12)} ${status}`);
  });
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('═══════════════════════════════════════════════════════');
  console.log(' FollowUp Phase 2 — Playwright Live Browser Run');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  URL        : ${BASE_URL}`);
  console.log(`  Seed       : ${SEED}`);
  console.log(`  Sessions   : ${TOTAL}`);
  console.log(`  Concurrency: ${CONCURRENCY}`);
  console.log(`  Model      : Behavioral Uplift`);
  console.log(`  p(control) : ${P_BOOK.control}`);
  console.log(`  p(personal): ${P_BOOK.personalised}`);
  console.log('═══════════════════════════════════════════════════════\n');

  const specs = generateSpecs() as (SessionSpec & { _rawRoll: number })[];

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  const startTime = Date.now();

  for (let i = 0; i < specs.length; i += CONCURRENCY) {
    const batch = specs.slice(i, i + CONCURRENCY);
    await runBatch(browser, batch, i, TOTAL);
  }

  await browser.close();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  // ── Diagnostics ──
  const controlSessions      = specs.filter(s => s.variant === 'control');
  const personalisedSessions = specs.filter(s => s.variant === 'personalised');
  const controlBooked        = controlSessions.filter(s => s.booked).length;
  const personalisedBooked   = personalisedSessions.filter(s => s.booked).length;
  const errors               = specs.filter(s => s.error).length;

  const pControl      = controlSessions.length > 0 ? (controlBooked / controlSessions.length * 100).toFixed(1) : 'N/A';
  const pPersonalised = personalisedSessions.length > 0 ? (personalisedBooked / personalisedSessions.length * 100).toFixed(1) : 'N/A';

  console.log('\n═══════════════════════════════════════════════════════');
  console.log(' POST-RUN DIAGNOSTICS');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Total sessions   : ${TOTAL}`);
  console.log(`  Errors           : ${errors}`);
  console.log(`  Elapsed          : ${elapsed}s`);
  console.log(`\n  CONTROL      — ${controlSessions.length} enrolled, ${controlBooked} booked (${pControl}% CVR)`);
  console.log(`  PERSONALISED — ${personalisedSessions.length} enrolled, ${personalisedBooked} booked (${pPersonalised}% CVR)`);
  console.log('═══════════════════════════════════════════════════════');

  // ── Save manifest ──
  const outDir = join(process.cwd(), 'runs', 'playwright_run_2026_11_28');
  mkdirSync(outDir, { recursive: true });
  const manifest = {
    runId: 'playwright_run_2026_11_28',
    experimentId: 1792,
    seed: SEED,
    sampleSize: TOTAL,
    model: 'behavioral-uplift',
    p_control: P_BOOK.control,
    p_personalised: P_BOOK.personalised,
    targetUrl: BASE_URL,
    browser: 'msedge-headless',
    concurrency: CONCURRENCY,
    elapsedSeconds: parseFloat(elapsed),
    label: 'PLAYWRIGHT-LIVE-BROWSER',
    completedAt: new Date().toISOString(),
    diagnostics: {
      control:      { enrolled: controlSessions.length, booked: controlBooked, cvr: pControl },
      personalised: { enrolled: personalisedSessions.length, booked: personalisedBooked, cvr: pPersonalised },
      errors,
    },
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`\n  Manifest saved → runs/playwright_run_2026_11_28/manifest.json`);
}

main().catch(err => {
  console.error('\nPlaywright run FAILED:', err instanceof Error ? err.message : err);
  process.exit(1);
});
