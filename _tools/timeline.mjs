import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const target = process.argv[2];
const prefix = process.argv[3];
const times = (process.argv[4] || '0.5,1,2,3,4,5,6,7,8').split(',').map(Number);
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });
const t0 = Date.now();
for (const t of times) {
  const wait = t * 1000 - (Date.now() - t0);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  await page.screenshot({ path: `_tools/${prefix}-${String(t).replace('.', '_')}.png` });
}
console.log('done', prefix);
await browser.close();
