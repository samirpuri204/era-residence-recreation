import puppeteer from 'puppeteer-core';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const base = process.argv[2] || 'http://127.0.0.1:4321/';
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
page.on('console', (m) => {
  if (m.type() === 'error') issues.push('CONSOLE ' + m.text().slice(0, 160));
});
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(base, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 8000));

// theme toggle
const toggles = await page.$$('[data-theme]');
console.log('theme toggles', toggles.length);
if (toggles.length) {
  const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || getComputedStyle(document.body).backgroundColor);
  await toggles[0].click();
  await new Promise((r) => setTimeout(r, 1600));
  const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || getComputedStyle(document.body).backgroundColor);
  console.log('theme before/after', before, after);
  await page.screenshot({ path: '_tools/theme-after.png' });
  await toggles[0].click();
  await new Promise((r) => setTimeout(r, 1600));
}

// in-page anchor / barba navigation
await page.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === '/apartments');
  a && a.click();
});
await new Promise((r) => setTimeout(r, 6000));
const nav = await page.evaluate(() => ({
  url: location.pathname,
  containers: document.querySelectorAll('[data-barba="container"]').length,
  h: document.documentElement.scrollHeight,
  st: window.ScrollTrigger ? ScrollTrigger.getAll().length : -1,
}));
console.log('after nav', JSON.stringify(nav));
await page.screenshot({ path: '_tools/after-nav.png' });
console.log([...new Set(issues)].slice(0, 10).join('\n') || 'no issues');
await browser.close();
