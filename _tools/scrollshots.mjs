import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = process.argv[2];
const prefix = process.argv[3];
const positions = (process.argv[4] || '900,1800,2700,3600,4500,6000,8000,12000,16000,20000,23000')
  .split(',')
  .map(Number);
const width = Number(process.argv[5] || 1440);
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width, height: 900 });
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(url, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 8000));
let prev = 0;
for (const y of positions) {
  // move in small steps so scroll-driven timelines play in order
  await page.evaluate(
    async (from, to) => {
      const dir = to > from ? 1 : -1;
      for (let p = from; dir > 0 ? p < to : p > to; p += dir * 300) {
        window.scrollTo(0, p);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, to);
      await new Promise((r) => setTimeout(r, 1600));
    },
    prev,
    y,
  );
  await page.screenshot({ path: `_tools/${prefix}-y${y}.png` });
  prev = y;
}
console.log('done');
await browser.close();
