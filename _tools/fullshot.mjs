import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = process.argv[2];
const width = Number(process.argv[3] || 1440);
const out = process.argv[4];
const scrollStep = Number(process.argv[5] || 700);
const settle = Number(process.argv[6] || 400);
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
const issues = [];
page.on('pageerror', (e) => issues.push('pageerror ' + e.message));
page.on('requestfailed', (r) => issues.push('reqfail ' + r.url()));
page.on('response', (r) => {
  if (r.status() >= 400) issues.push('http ' + r.status() + ' ' + r.url());
});
await page.setViewport({ width, height: 900 });
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(url, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6500));
// scroll the full page to trigger lazyload + scroll animations
await page.evaluate(
  async (step, wait) => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, wait));
    }
    window.scrollTo(0, h);
    await new Promise((r) => setTimeout(r, 1200));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 2500));
  },
  scrollStep,
  settle,
);
const height = await page.evaluate(() => document.documentElement.scrollHeight);
await page.screenshot({ path: out, fullPage: true });
console.log('height', height);
console.log([...new Set(issues)].slice(0, 15).join('\n') || 'no issues');
await browser.close();
