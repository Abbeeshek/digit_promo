import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(ROOT, reqPath === '/' ? 'index.html' : reqPath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/`;
console.log(`Test server listening at ${baseUrl}`);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const failedRequests = [];
const externalRequests = [];
const consoleErrors = [];
const pageErrors = [];

page.on('request', (req) => {
  const url = req.url();
  if (url.startsWith('http://') || url.startsWith('https://')) {
    if (!url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  }
});

page.on('response', (res) => {
  if (res.status() >= 400) {
    failedRequests.push(`${res.status()} ${res.url()}`);
  }
});

page.on('console', (msg) => {
  if (msg.type() === 'error') {
    consoleErrors.push(msg.text());
  }
});

page.on('pageerror', (err) => {
  pageErrors.push(err.message);
});

await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);

const stats = await page.evaluate(() => ({
  title: document.title,
  imgs: document.querySelectorAll('img').length,
  brokenImgs: Array.from(document.querySelectorAll('img')).filter(
    (img) => img.complete && img.naturalWidth === 0
  ).length,
  svgs: document.querySelectorAll('svg').length,
  bodyTextLen: document.body.innerText.trim().length,
}));

console.log('Local render stats:', stats);
console.log('External requests count:', externalRequests.length);
if (externalRequests.length > 0) {
  console.log('Sample external requests:', externalRequests.slice(0, 15));
}
console.log('Failed requests count:', failedRequests.length);
if (failedRequests.length > 0) {
  console.log('Failed requests:', failedRequests.slice(0, 15));
}
console.log('Console errors count:', consoleErrors.length);
if (consoleErrors.length > 0) {
  console.log('Console errors:', consoleErrors.slice(0, 10));
}
console.log('Page errors count:', pageErrors.length);
if (pageErrors.length > 0) {
  console.log('Page errors:', pageErrors.slice(0, 10));
}

await browser.close();
server.close();
