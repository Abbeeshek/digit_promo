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

// 1. Direct navigation to /work
await page.goto(`${baseUrl}/work`, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(2000);

const totalHeight = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y <= totalHeight; y += 400) {
  await page.evaluate((pos) => window.scrollTo(0, pos), y);
  await page.waitForTimeout(350);
}
await page.waitForTimeout(2000);

const workStats = await page.evaluate(() => ({
  url: window.location.pathname,
  scrollHeight: document.body.scrollHeight,
  imgs: document.querySelectorAll('img').length,
  brokenImgs: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length,
  videos: document.querySelectorAll('video').length,
  svgs: document.querySelectorAll('svg').length,
  bodyTextLen: document.body.innerText.trim().length,
}));

// 2. Test SPA navigation: / -> click WORK -> click HOME
await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(1500);
await page.locator('a[href="./work"], a[href="/work"]').first().click();
await page.waitForTimeout(2500);
const afterClickWork = await page.evaluate(() => ({
  pathname: window.location.pathname,
  scrollHeight: document.body.scrollHeight,
  imgs: document.querySelectorAll('img').length,
}));

await page.locator('a[href="./"], a[href="/"]').first().click();
await page.waitForTimeout(2500);
const afterClickHome = await page.evaluate(() => ({
  pathname: window.location.pathname,
  scrollHeight: document.body.scrollHeight,
}));

console.log('Direct /work audit:', JSON.stringify(workStats, null, 2));
console.log('SPA click / -> /work:', JSON.stringify(afterClickWork, null, 2));
console.log('SPA click /work -> /:', JSON.stringify(afterClickHome, null, 2));
console.log('Failed requests:', failedRequests.length, failedRequests.slice(0, 10));
console.log('Console errors:', consoleErrors.length, consoleErrors.slice(0, 10));
console.log('Page errors:', pageErrors.length, pageErrors.slice(0, 10));

await browser.close();
srv.kill();
