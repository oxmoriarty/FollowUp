import { chromium } from 'playwright';

async function testSingleSession() {
  console.log('Launching browser (Edge)...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('Navigating to live app root...');
  await page.goto('https://follow-up-eight.vercel.app/', { waitUntil: 'networkidle' });

  console.log('Clicking Make an Enquiry button...');
  await page.click('button:has-text("Make an Enquiry")');

  console.log('Waiting for enquiry form...');
  await page.waitForSelector('#customer-name', { timeout: 10000 });

  console.log('Filling enquiry form...');
  await page.fill('#customer-name', 'Live Playwright Tester');
  await page.fill('#customer-email', 'playwright.test@example.com');
  await page.selectOption('#session-reason', 'Family & Milestone Portrait');
  await page.fill('#optional-note', 'Testing live browser replication.');

  console.log('Submitting enquiry...');
  await page.click('button[type="submit"]');

  console.log('Waiting for inbox message...');
  await page.waitForSelector('#inbox-heading', { timeout: 15000 });

  const hasGallery = await page.$('.inbox-gallery');
  const variant = hasGallery ? 'personalised' : 'control';
  console.log(`Assigned variant: ${variant}`);

  console.log('Clicking to session details...');
  await page.click('button:has-text("Review Session & Available Slots")');

  console.log('Waiting for session details...');
  await page.waitForSelector('#service-heading', { timeout: 10000 });

  console.log('Clicking Choose a Slot...');
  await page.click('button:has-text("Choose a Slot")');

  console.log('Waiting for slots...');
  await page.waitForSelector('#slots-heading', { timeout: 10000 });

  // If slots are full, refresh availability
  const refreshBtn = await page.$('button:has-text("Refresh Availability")');
  if (refreshBtn) {
    console.log('Slots full, refreshing availability...');
    await refreshBtn.click();
    await page.waitForTimeout(1000);
  }

  console.log('Selecting first available slot...');
  const slotBtn = await page.waitForSelector('button.slot-button:not([disabled])', { timeout: 5000 });
  await slotBtn.click();

  console.log('Confirming booking...');
  await page.click('button:has-text("Confirm Booking")');

  console.log('Waiting for confirmation...');
  await page.waitForSelector('#confirmed-heading', { timeout: 15000 });
  console.log('SUCCESS! Booking confirmed on live web app!');

  await browser.close();
}

testSingleSession().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
