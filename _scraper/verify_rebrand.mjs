import { chromium } from 'playwright';

const BASE = 'http://localhost:3000';
const ROUTES = [
  '/',
  '/work',
  '/work/aurelis-beach',
  '/studio',
  '/whispers',
  '/whispers/architecture-in-the-digital-age',
  '/contact',
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const failedRequests = [];
const consoleErrors = [];
const pageErrors = [];

page.on('response', (res) => {
  if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
});
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => pageErrors.push(err.message));

for (const route of ROUTES) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= h; y += 700) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(500);

  const info = await page.evaluate(() => {
    const text = document.body.innerText;
    const leftoverCreate = text.match(/Create®|Create\\Studio|Create Studio|Create Design Studio|hello@create|tobias@create|amelia@create|sofia@create|lucas@create/gi) || [];
    const digitMatches = text.match(/Digit®|Digit\\Studio|Digit Studio|Digit Design Studio/gi) || [];
    const preservedEnglish = {
      weCreateStories: text.includes('WE CREATE STORIES PEOPLE REMEMBER.'),
      weCreateLower: text.includes('we create'),
    };
    return {
      title: document.title,
      brokenImgs: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length,
      leftoverCreate,
      digitCount: digitMatches.length,
      preservedEnglish,
    };
  });
  console.log(route, JSON.stringify(info));
}

console.log('Failed requests:', failedRequests.length, failedRequests);
console.log('Console errors:', consoleErrors.length, consoleErrors);
console.log('Page errors:', pageErrors.length, pageErrors);

await browser.close();
