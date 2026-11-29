import { chromium } from 'playwright';

async function debugSlots() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);

  await page.goto('https://bookprimestudio.vercel.app/');
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });

  await page.goto('https://bookprimestudio.vercel.app/enquiry', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#customer-name');
  await page.fill('#customer-name', 'Debug User');
  await page.fill('#customer-email', 'debug@test.com');
  await page.click('button[type="submit"]');
  await page.waitForSelector('#inbox-heading', { timeout: 20000 });

  // Click the CTA in the message
  const cta = await page.$('button.pill-btn.pill-btn-dark');
  if (cta) await cta.click();
  await page.waitForSelector('#service-heading', { timeout: 10000 });

  const continueBtn = await page.$('button:has-text("Choose a Slot")');
  if (continueBtn) await continueBtn.click();
  await page.waitForSelector('#slots-heading', { timeout: 10000 });

  // Wait until loading spinner is gone (slots loaded OR error shown)
  await page.waitForFunction(
    () => !document.querySelector('p')?.textContent?.includes('Loading available'),
    { timeout: 15000 }
  );

  const content = await page.innerText('section');
  console.log('SLOT PAGE CONTENT:\n' + content.slice(0, 800));

  const slotBtns = await page.$$('button.slot-button');
  console.log('\nslot-button count:', slotBtns.length);
  for (const btn of slotBtns) {
    const disabled = await btn.getAttribute('disabled');
    const text = await btn.innerText();
    console.log('  Slot:', text.replace(/\n/g, ' | '), '| disabled:', disabled);
  }

  const refresh = await page.$('button:has-text("Refresh Availability")');
  console.log('\nRefresh button present:', !!refresh);

  await browser.close();
}

debugSlots().catch(err => { console.error('FAIL:', err.message?.split('\n')[0]); process.exit(1); });
