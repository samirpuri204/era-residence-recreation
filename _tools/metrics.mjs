import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = process.argv[2];
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
await page.setViewport({ width: Number(process.argv[3]||1440), height: 900 });
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(url, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 13000));
const info = await page.evaluate(() => {
  const secs = [...document.querySelectorAll('section')].map((s) => ({
    cls: s.className.slice(0, 40),
    top: Math.round(s.getBoundingClientRect().top + window.scrollY),
    h: Math.round(s.getBoundingClientRect().height),
  }));
  return { docH: document.documentElement.scrollHeight, secs };
});
console.log(JSON.stringify(info, null, 0).slice(0, 3000));
await browser.close();
