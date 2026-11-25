import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const target = process.argv[2];
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width: 1440, height: 900 });
const t0 = Date.now();
await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });
const samples = await page.evaluate(async () => {
  const out = [];
  const start = performance.now();
  return await new Promise((resolve) => {
    const tick = () => {
      const pre = document.querySelector('[data-preloader]');
      const arch = getComputedStyle(document.documentElement).getPropertyValue('--arch-y');
      const hero = document.querySelector('.hero-w_bg_master_img');
      out.push({
        t: Math.round(performance.now() - start),
        display: pre ? getComputedStyle(pre).display : 'gone',
        archW: pre ? getComputedStyle(pre).getPropertyValue('--arch-w') : '',
        archY: pre ? getComputedStyle(pre).getPropertyValue('--arch-y') : '',
        heroScale: hero ? getComputedStyle(hero).transform : '',
        y: window.scrollY,
      });
      if (performance.now() - start > 14000) resolve(out);
      else setTimeout(tick, 250);
    };
    tick();
  });
});
for (const s of samples) console.log(s.t, s.display, s.archW, s.archY, s.heroScale, s.y);
console.log('load ms', Date.now() - t0);
await browser.close();
