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
await page.setViewport({ width: Number(process.argv[3]||1440), height: 844 });
const issues = [];
page.on('pageerror', (e) => issues.push('PAGEERROR ' + e.message));
page.on('requestfailed', (r) => {
  const u = r.url();
  if (!u.endsWith('.webm')) issues.push('REQFAIL ' + u + ' ' + (r.failure()?.errorText || ''));
});
page.on('response', (r) => {
  if (r.status() >= 400) issues.push('HTTP' + r.status() + ' ' + r.url());
});
page.on('console', (m) => {
  if (m.type() === 'error') issues.push('CONSOLE ' + m.text().slice(0, 200));
});
await page.evaluateOnNewDocument(() => {
  try {
    sessionStorage.setItem('hasVisited', 'true');
    localStorage.setItem('cookies', 'accepted');
  } catch {}
});
await page.goto(url, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
await page.evaluate(async () => {
  const h = document.documentElement.scrollHeight;
  for (let y = 0; y < h; y += 500) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  await new Promise((r) => setTimeout(r, 800));
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 1500));
});
const state = await page.evaluate(() => ({
  lenis: !!window.lenis,
  lenisClass: document.documentElement.classList.contains('lenis'),
  st: window.ScrollTrigger ? ScrollTrigger.getAll().length : -1,
  splitWords: document.querySelectorAll('.split-word, [class*="split"]').length,
  heroTitleChars: document.querySelectorAll('.hero_t_t .split-char, .split-char').length,
  docH: document.documentElement.scrollHeight,
}));
console.log(JSON.stringify(state));
console.log([...new Set(issues)].slice(0, 20).join('\n') || 'no issues');
await browser.close();
