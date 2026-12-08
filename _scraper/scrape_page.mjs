import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_DIR = path.resolve(__dirname, '..');

const TARGET_URL = process.argv[2] || 'https://createstudio.framer.media/work';
const HTML_OUT_REL = process.argv[3] || 'work/index.html';

const MIME_EXT = {
  'text/html': '.html',
  'text/css': '.css',
  'application/javascript': '.js',
  'text/javascript': '.js',
  'application/x-javascript': '.js',
  'application/json': '.json',
  'application/ld+json': '.json',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
  'font/woff2': '.woff2',
  'font/woff': '.woff',
  'font/ttf': '.ttf',
  'font/otf': '.otf',
  'application/font-woff2': '.woff2',
  'application/font-woff': '.woff',
  'application/wasm': '.wasm',
  'model/gltf-binary': '.glb',
  'model/gltf+json': '.gltf',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'application/octet-stream': '',
};

function shortHash(str) {
  return crypto.createHash('sha256').update(str).digest('hex').slice(0, 8);
}

function sanitizeSegment(seg) {
  return seg.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
}

function getExtensionFromContentType(contentType) {
  if (!contentType) return '';
  const mime = contentType.split(';')[0].trim().toLowerCase();
  return MIME_EXT[mime] ?? '';
}

function stripDynamicFramerParams(parsed) {
  if (parsed.hostname === 'framerusercontent.com') {
    const clean = new URL(parsed.toString());
    clean.searchParams.delete('scale-down-to');
    clean.searchParams.delete('width');
    clean.searchParams.delete('height');
    clean.searchParams.delete('range');
    return clean;
  }
  return parsed;
}

function urlToLocalRelPath(rawUrl, contentType, isMainDoc = false) {
  if (isMainDoc) return HTML_OUT_REL;

  let parsed;
  try {
    parsed = stripDynamicFramerParams(new URL(rawUrl));
  } catch {
    return null;
  }

  const host = sanitizeSegment(parsed.hostname);
  let pathname = parsed.pathname || '/';
  if (pathname.endsWith('/')) pathname += 'index';

  const rawParts = pathname.split('/').filter(Boolean).map(sanitizeSegment);
  if (rawParts.length === 0) rawParts.push('index');

  let last = rawParts.pop();
  const extMatch = last.match(/\.[a-zA-Z0-9]{1,12}$/);
  let ext = extMatch ? extMatch[0] : '';
  let base = ext ? last.slice(0, -ext.length) : last;

  if (!ext) ext = getExtensionFromContentType(contentType);
  if (parsed.search) base += `_q_${shortHash(parsed.search)}`;
  if (base.length > 80) base = `${base.slice(0, 60)}_${shortHash(base)}`;

  return ['assets', host, ...rawParts, `${base}${ext}`].join('/');
}

function isTextAsset(contentType, relPath) {
  const ct = (contentType || '').toLowerCase();
  if (
    ct.includes('text/') ||
    ct.includes('javascript') ||
    ct.includes('json') ||
    ct.includes('svg') ||
    ct.includes('xml')
  ) {
    return true;
  }
  const ext = path.extname(relPath).toLowerCase();
  return ['.html', '.htm', '.js', '.mjs', '.cjs', '.css', '.json', '.svg', '.xml', '.txt'].includes(ext);
}

async function autoScroll(page) {
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= totalHeight; y += 400) {
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: 'instant' }), y);
    await page.waitForTimeout(450);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

async function main() {
  console.log(`Scraping ${TARGET_URL} -> ${HTML_OUT_REL} ...`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();
  const byRelPath = new Map();
  let mainHtmlUrl = null;

  page.on('response', async (response) => {
    try {
      const url = response.url();
      if (!url.startsWith('http://') && !url.startsWith('https://')) return;
      const status = response.status();
      if (status < 200 || status >= 300) return;

      const request = response.request();
      const contentType = response.headers()['content-type'] || '';
      const isMainDoc =
        request.isNavigationRequest() &&
        request.frame() === page.mainFrame() &&
        contentType.toLowerCase().includes('text/html');

      if (isMainDoc && !mainHtmlUrl) mainHtmlUrl = url;

      const relPath = urlToLocalRelPath(url, contentType, isMainDoc && url === mainHtmlUrl);
      if (!relPath) return;

      const buffer = await response.body().catch(() => null);
      if (!buffer) return;

      const existing = byRelPath.get(relPath);
      if (existing) {
        existing.urls.add(url);
        if (buffer.length > existing.buffer.length) existing.buffer = buffer;
        return;
      }

      const urls = new Set([url]);
      try {
        urls.add(stripDynamicFramerParams(new URL(url)).toString());
      } catch {}

      byRelPath.set(relPath, {
        urls,
        relPath,
        contentType,
        buffer,
        isText: isTextAsset(contentType, relPath),
      });
    } catch {}
  });

  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(3000);
  await autoScroll(page);
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(3000);

  const liveStats = await page.evaluate(() => ({
    scrollHeight: document.body.scrollHeight,
    imgs: document.querySelectorAll('img').length,
    svgs: document.querySelectorAll('svg').length,
    videos: document.querySelectorAll('video').length,
    title: document.title,
  }));
  console.log('Live /work stats:', liveStats);
  console.log(`Captured ${byRelPath.size} resources.`);

  // Build replacement pairs from ALL captured URLs on this page
  const replacementPairs = [];
  for (const entry of byRelPath.values()) {
    if (entry.relPath === HTML_OUT_REL) continue;
    const localRootRef = `/${entry.relPath}`;
    for (const rawUrl of entry.urls) {
      replacementPairs.push({
        raw: rawUrl,
        htmlEscaped: rawUrl.replace(/&/g, '&amp;'),
        localRef: localRootRef,
      });
    }
  }
  replacementPairs.sort((a, b) => b.raw.length - a.raw.length);

  let savedNew = 0;
  let rewrittenFiles = 0;

  for (const entry of byRelPath.values()) {
    const destPath = path.join(OUT_DIR, entry.relPath);
    const isHtml = entry.relPath === HTML_OUT_REL;

    // Preserve already-saved/patched assets (only overwrite HTML_OUT_REL or write new files)
    if (!isHtml && fs.existsSync(destPath)) {
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    if (entry.isText) {
      let text = entry.buffer.toString('utf8');
      let fileReplacements = 0;

      for (const pair of replacementPairs) {
        if (text.includes(pair.raw)) {
          const parts = text.split(pair.raw);
          fileReplacements += parts.length - 1;
          text = parts.join(pair.localRef);
        }
        if (pair.htmlEscaped !== pair.raw && text.includes(pair.htmlEscaped)) {
          const parts = text.split(pair.htmlEscaped);
          fileReplacements += parts.length - 1;
          text = parts.join(pair.localRef);
        }
      }

      if (isHtml) {
        text = text.replace(/<base\s+[^>]*>/gi, '');
      }

      if (fileReplacements > 0) rewrittenFiles++;
      fs.writeFileSync(destPath, text, 'utf8');
    } else {
      fs.writeFileSync(destPath, entry.buffer);
    }
    savedNew++;
  }

  console.log(`Saved ${savedNew} new/page files (rewrote ${rewrittenFiles} text files).`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
