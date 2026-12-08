import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_DIR = path.resolve(__dirname, '..');
const TARGET_URL = 'https://createstudio.framer.media/';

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
  // For framerusercontent.com images/cms, dynamic query params like scale-down-to, width, height, range
  // are appended at runtime by Framer's Image / CMS components.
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
  if (isMainDoc) return 'index.html';

  let parsed;
  try {
    parsed = stripDynamicFramerParams(new URL(rawUrl));
  } catch {
    return null;
  }

  const host = sanitizeSegment(parsed.hostname);
  let pathname = parsed.pathname || '/';
  if (pathname.endsWith('/')) {
    pathname += 'index';
  }

  const rawParts = pathname.split('/').filter(Boolean).map(sanitizeSegment);
  if (rawParts.length === 0) rawParts.push('index');

  let last = rawParts.pop();
  const extMatch = last.match(/\.[a-zA-Z0-9]{1,12}$/);
  let ext = extMatch ? extMatch[0] : '';
  let base = ext ? last.slice(0, -ext.length) : last;

  if (!ext) {
    ext = getExtensionFromContentType(contentType);
  }

  if (parsed.search) {
    base += `_q_${shortHash(parsed.search)}`;
  }

  if (base.length > 80) {
    base = `${base.slice(0, 60)}_${shortHash(base)}`;
  }

  const relParts = ['assets', host, ...rawParts, `${base}${ext}`];
  return relParts.join('/');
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
  await page.evaluate(async () => {
    const totalHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y <= totalHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 500));
    }
    window.scrollTo({ top: totalHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 1000));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

async function main() {
  console.log(`Scraping ${TARGET_URL} into ${OUT_DIR} ...`);

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();

  // Map: canonicalKey (relPath) -> { urls: Set<string>, relPath, contentType, buffer, isText }
  const byRelPath = new Map();
  let mainHtmlUrl = null;

  page.on('response', async (response) => {
    try {
      const url = response.url();
      if (!url.startsWith('http://') && !url.startsWith('https://')) return;

      const status = response.status();
      if (status < 200 || status >= 300) return;

      const request = response.request();
      const headers = response.headers();
      const contentType = headers['content-type'] || '';
      const isMainDoc =
        request.isNavigationRequest() &&
        request.frame() === page.mainFrame() &&
        contentType.toLowerCase().includes('text/html');

      if (isMainDoc && !mainHtmlUrl) {
        mainHtmlUrl = url;
      }

      const relPath = urlToLocalRelPath(url, contentType, isMainDoc && url === mainHtmlUrl);
      if (!relPath) return;

      // Skip partial byte-range CMS responses if we already have a larger or full one,
      // or fetch the full file if it's a range query.
      const buffer = await response.body().catch(() => null);
      if (!buffer) return;

      const existing = byRelPath.get(relPath);
      if (existing) {
        existing.urls.add(url);
        // Keep the larger buffer (e.g., higher-res image or fuller payload)
        if (buffer.length > existing.buffer.length) {
          existing.buffer = buffer;
        }
        return;
      }

      const urls = new Set([url]);
      // Also register the stripped base URL for framerusercontent.com
      try {
        const stripped = stripDynamicFramerParams(new URL(url)).toString();
        urls.add(stripped);
      } catch {}

      byRelPath.set(relPath, {
        urls,
        relPath,
        contentType,
        buffer,
        isText: isTextAsset(contentType, relPath),
      });
    } catch {
      // Ignore transient response errors
    }
  });

  console.log('Navigating and waiting for networkidle...');
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 90000 });

  console.log('Initial load complete. Waiting 4s for hydration and WebGL/3D init...');
  await page.waitForTimeout(4000);

  console.log('Scrolling page to trigger lazy-loaded chunks, images, and 3D scenes...');
  await autoScroll(page);

  console.log('Waiting for networkidle after scroll...');
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});

  console.log('Waiting extra 5s for WebGL/Canvas/Framer Motion execution...');
  await page.waitForTimeout(5000);

  const stats = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    svgs: document.querySelectorAll('svg').length,
    imgs: document.querySelectorAll('img').length,
    title: document.title,
  }));
  console.log('Page stats:', stats);
  console.log(`Captured ${byRelPath.size} unique local files.`);

  // Build replacement pairs using root-relative `/assets/...` paths so they work
  // identically from index.html, CSS, ES module imports, and React img/video/fetch calls.
  const replacementPairs = [];
  for (const entry of byRelPath.values()) {
    if (entry.relPath === 'index.html') continue;
    const localRootRef = `/${entry.relPath}`;
    for (const rawUrl of entry.urls) {
      replacementPairs.push({
        raw: rawUrl,
        htmlEscaped: rawUrl.replace(/&/g, '&amp;'),
        localRef: localRootRef,
      });
    }
  }
  // Sort longest first to prevent partial prefix collisions
  replacementPairs.sort((a, b) => b.raw.length - a.raw.length);

  let rewrittenFiles = 0;
  let totalReplacements = 0;

  for (const entry of byRelPath.values()) {
    const destPath = path.join(OUT_DIR, entry.relPath);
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

      if (entry.relPath === 'index.html') {
        text = text.replace(/<base\s+[^>]*>/gi, '');
      }

      if (fileReplacements > 0) {
        rewrittenFiles++;
        totalReplacements += fileReplacements;
      }

      fs.writeFileSync(destPath, text, 'utf8');
    } else {
      fs.writeFileSync(destPath, entry.buffer);
    }
  }

  console.log(
    `Saved ${byRelPath.size} files to ${OUT_DIR}. Rewrote ${totalReplacements} URLs across ${rewrittenFiles} text files.`
  );

  await browser.close();
}

main().catch((err) => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
