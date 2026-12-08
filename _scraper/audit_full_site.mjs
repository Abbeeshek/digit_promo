import { spawn } from 'child_process';
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TEST_PORT = 3199;
const srv = spawn('node', ['server.mjs'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(TEST_PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Server timeout')), 5000);
  srv.stdout.on('data', (d) => {
    if (d.toString().includes('running at')) {
      clearTimeout(timer);
      resolve();
    }
  });
  srv.stderr.on('data', (d) => console.error('[srv stderr]', d.toString()));
});

const baseUrl = `http://127.0.0.1:${TEST_PORT}`;
const browser = await chromium.launch({
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'],
});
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

const routes = [
  '/',
  '/work',
  '/studio',
  '/whispers',
  '/contact',
  '/404',
  '/whispers/rethinking-product-design-with-intelligence',
  '/whispers/architecture-in-the-digital-age',
  '/whispers/designing-trust-why-digital-brands-win-with-simplicity',
  '/whispers/digital-identities-across-cultures',
  '/whispers/how-automotive-brands-win-online',
  '/whispers/the-future-of-e-mobility-marketing-from-lindholm',
  '/whispers/why-hospitality-brands-need-digital-experiences-that-feel-like-destinations',
];

for (const route of routes) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= h; y += 700) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(500);

  const stats = await page.evaluate(() => ({
    scrollHeight: document.body.scrollHeight,
    imgs: document.querySelectorAll('img').length,
    brokenImgs: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length,
    videos: document.querySelectorAll('video').length,
    svgs: document.querySelectorAll('svg').length,
  }));
  console.log(`${route}:`, JSON.stringify(stats));
}

// Test SPA transitions across top-level nav
await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(800);
for (const target of ['work', 'studio', 'whispers', 'contact']) {
  await page.locator(`a[href="./${target}"], a[href="/${target}"]`).first().click();
  await page.waitForTimeout(1200);
  const p = await page.evaluate(() => window.location.pathname);
  console.log(`SPA -> /${target}: ${p}`);
}

console.log('Failed requests:', failedRequests.length, failedRequests.slice(0, 10));
console.log('Console errors:', consoleErrors.length, consoleErrors.slice(0, 10));
console.log('Page errors:', pageErrors.length, pageErrors.slice(0, 10));

await browser.close();
srv.kill();
