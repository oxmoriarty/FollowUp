/** Quick smoke test — 1 session on the live app */
import { chromium } from 'playwright';

async function smoke() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(30_000);

  console.log('→ Navigating and clearing stale storage');
  await page.goto('https://bookprimestudio.vercel.app/');
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });

  console.log('→ Navigating to enquiry form');
  await page.goto('https://bookprimestudio.vercel.app/enquiry', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#customer-name');

  console.log('→ Filling form');
  await page.fill('#customer-name', 'Smoke Test User');
  await page.fill('#customer-email', 'smoke.test@example.com');
  await page.selectOption('#session-reason', 'LinkedIn & Personal Branding');

  console.log('→ Submitting');
  await page.click('button[type="submit"]');

  console.log('→ Waiting for inbox...');
  await page.waitForSelector('#inbox-heading', { timeout: 20_000 });

  const hasGallery = await page.$('.inbox-gallery');
  const variant = hasGallery ? 'personalised' : 'control';
  console.log(`✓ Variant assigned: ${variant}`);

  console.log('→ Clicking through to session details');
  await page.click('button:has-text("Review Session & Available Slots")');
  await page.waitForSelector('#service-heading');

  console.log('→ Navigating to slots');
  await page.click('button:has-text("Choose a Slot")');
  await page.waitForSelector('#slots-heading');

  // Wait for /api/slots to finish loading
  await page.waitForFunction(
    () => !Array.from(document.querySelectorAll('p')).some(p => p.textContent?.includes('Loading available')),
    { timeout: 15000 }
  );

  const refresh = await page.$('button:has-text("Refresh Availability")');
  if (refresh) { await refresh.click(); await page.waitForTimeout(2000); }

  const slot = await page.$('button.slot-button:not([disabled])');
  if (!slot) { console.error('✗ No available slots!'); await browser.close(); process.exit(1); }
  await slot.click();

  console.log('→ Confirming booking');
  await page.click('button:has-text("Confirm Booking")');
  await page.waitForSelector('#confirmed-heading', { timeout: 20_000 });

  console.log('✓ SMOKE TEST PASSED — full flow works on live app!');
  await ctx.close();
  await browser.close();
}

smoke().catch(err => { console.error('✗ SMOKE FAILED:', err.message?.split('\n')[0]); process.exit(1); });
