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
const log = [];
page.on('pageerror', (e) => log.push('PAGEERROR ' + e.message));
page.on('request', (r) => {
  if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') log.push('REQ ' + r.method() + ' ' + r.url());
});
page.on('requestfailed', (r) => log.push('FAIL ' + r.url() + ' ' + (r.failure()?.errorText || '')));
page.on('response', (r) => {
  if (r.url().includes('/apartments')) log.push('RES ' + r.status() + ' ' + r.url());
  if (r.status() >= 400) log.push('HTTP' + r.status() + ' ' + r.url());
});
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(base, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 7000));
log.push('--- click ---');
await page.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === '/apartments');
  a.click();
});
await new Promise((r) => setTimeout(r, 7000));
console.log(log.slice(-30).join('\n'));
await browser.close();
