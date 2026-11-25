import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const base = process.argv[2];
const prefix = process.argv[3];
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width: 1440, height: 900 });
const issues = [];
page.on('pageerror', (e) => issues.push('PAGEERROR ' + e.message));
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(base, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 9000));
await page.screenshot({ path: `_tools/${prefix}-day.png` });
const night = await page.$('[data-tab-trigger="night"]');
console.log('night trigger', !!night);
if (night) {
  await night.click();
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: `_tools/${prefix}-night-mid.png` });
  await new Promise((r) => setTimeout(r, 2200));
  await page.screenshot({ path: `_tools/${prefix}-night.png` });
}
const state = await page.evaluate(() => ({
  dayImgs: [...document.querySelectorAll('.hero-w_bg_master_img_day')].map((e) => getComputedStyle(e).opacity),
  nightImgs: [...document.querySelectorAll('.hero-w_bg_master_img_night')].map((e) => getComputedStyle(e).opacity),
  tabClasses: [...document.querySelectorAll('[data-tab-trigger]')].map((e) => e.className),
}));
console.log(JSON.stringify(state));
console.log(issues.join('\n') || 'no issues');
await browser.close();
