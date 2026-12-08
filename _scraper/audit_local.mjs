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

const baseUrl = `http://127.0.0.1:${TEST_PORT}/`;
const browser = await chromium.launch({
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const externalRequests = [];
const failedRequests = [];
const consoleErrors = [];
const pageErrors = [];

page.on('request', (req) => {
  const u = req.url();
  if ((u.startsWith('http://') || u.startsWith('https://')) && !u.startsWith(baseUrl)) {
    externalRequests.push(u);
  }
});
page.on('response', (res) => {
  if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
});
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => pageErrors.push(err.message));

await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);

const totalHeight = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y <= totalHeight; y += 400) {
  await page.evaluate((pos) => window.scrollTo(0, pos), y);
  await page.waitForTimeout(350);
}
await page.waitForTimeout(3000);

const check = await page.evaluate(() => {
  const text = document.body.innerText;
  const upper = text.toUpperCase();
  return {
    scrollHeight: document.body.scrollHeight,
    imgs: document.querySelectorAll('img').length,
    brokenImgs: Array.from(document.querySelectorAll('img')).filter((i) => i.complete && i.naturalWidth === 0).length,
    videos: document.querySelectorAll('video').length,
    svgs: document.querySelectorAll('svg').length,
    hasWeListen: text.includes('we listen'),
    hasWeImagine: text.includes('we imagine'),
    hasBrands: upper.includes('BRANDS WHO ARE PART'),
    hasStudioPlan: text.includes('Studio'),
    hasScalePlan: text.includes('Scale'),
    hasReviews: text.includes('98 reviews') || text.includes('5 / 5'),
    has80: text.includes('80'),
    has89: text.includes('89'),
    has120: text.includes('120'),
    hasSelectedProjects: upper.includes('SELECTED') || upper.includes('WORK') || upper.includes('PROJECTS'),
    hasTeam: upper.includes('TEAM') || upper.includes('STUDIO'),
    navLinks: Array.from(document.querySelectorAll('nav a, header a')).map((a) => ({
      text: a.innerText.trim(),
      href: a.getAttribute('href'),
    })),
  };
});

console.log('Local scrolled audit:', JSON.stringify(check, null, 2));
console.log('External requests:', externalRequests.length);
if (externalRequests.length) console.log(externalRequests.slice(0, 15));
console.log('Failed requests:', failedRequests.length);
if (failedRequests.length) console.log(failedRequests.slice(0, 15));
console.log('Console errors:', consoleErrors.length);
if (consoleErrors.length) console.log(consoleErrors.slice(0, 10));
console.log('Page errors:', pageErrors.length);
if (pageErrors.length) console.log(pageErrors.slice(0, 10));

await browser.close();
srv.kill();
