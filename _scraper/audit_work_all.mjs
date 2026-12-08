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
  '/work',
  '/work/aurelis-beach',
  '/work/blackwell-motors',
  '/work/lindholm-aspen877',
  '/work/monolith-architecture',
  '/work/numeriq-fashion',
];

for (const route of routes) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= h; y += 600) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(1000);

  const stats = await page.evaluate(() => ({
    title: document.title,
    scrollHeight: document.body.scrollHeight,
    imgs: document.querySelectorAll('img').length,
    brokenImgs: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length,
    videos: document.querySelectorAll('video').length,
    svgs: document.querySelectorAll('svg').length,
  }));
  console.log(`Route ${route}:`, JSON.stringify(stats));
}

// Test clicking a case study from /work
await page.goto(`${baseUrl}/work`, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1000);
await page.locator('a[href*="/work/aurelis-beach"]').first().click();
await page.waitForTimeout(2000);
const clickedPath = await page.evaluate(() => ({ pathname: window.location.pathname, title: document.title }));
console.log('Clicked /work -> aurelis-beach:', JSON.stringify(clickedPath));

console.log('Failed requests:', failedRequests.length, failedRequests.slice(0, 10));
console.log('Console errors:', consoleErrors.length, consoleErrors.slice(0, 10));
console.log('Page errors:', pageErrors.length, pageErrors.slice(0, 10));

await browser.close();
srv.kill();
