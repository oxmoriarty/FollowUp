import { chromium } from 'playwright';

async function debugPage() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('https://follow-up-eight.vercel.app/', { waitUntil: 'networkidle' });
  console.log('PAGE URL:', page.url());
  console.log('PAGE TITLE:', await page.title());
  const bodyText = await page.innerText('body');
  console.log('BODY TEXT PREVIEW:', bodyText.slice(0, 500));
  await browser.close();
}

debugPage().catch(console.error);
