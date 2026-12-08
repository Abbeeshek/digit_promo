import { chromium } from 'playwright';

const TARGET = 'https://createstudio.framer.media/';

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const requests = [];
  const failed = [];
  page.on('response', async (res) => {
    const url = res.url();
    const status = res.status();
    const ct = res.headers()['content-type'] || '';
    requests.push({ url, status, ct });
    if (status >= 400) failed.push({ url, status });
  });

  await page.goto(TARGET, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(3000);

  // Slow scroll to trigger every IntersectionObserver & lazy chunk
  const totalHeight = await page.evaluate(() => document.body.scrollHeight);
  console.log('Initial scrollHeight:', totalHeight);

  for (let y = 0; y <= totalHeight; y += 350) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(450);
  }
  await page.waitForTimeout(3000);

  const info = await page.evaluate(() => {
    const canvases = Array.from(document.querySelectorAll('canvas')).map((c) => ({
      w: c.width,
      h: c.height,
      rect: c.getBoundingClientRect().toJSON(),
    }));
    const videos = Array.from(document.querySelectorAll('video')).map((v) => ({
      src: v.currentSrc || v.src,
      sources: Array.from(v.querySelectorAll('source')).map((s) => s.src),
    }));
    const iframes = Array.from(document.querySelectorAll('iframe')).map((f) => f.src);
    const bodyText = document.body.innerText;
    const hasWeListen = bodyText.includes('we listen');
    const hasWeImagine = bodyText.includes('we imagine');
    const hasDiscovery = bodyText.includes('DISCOVERY');
    const hasBrands = bodyText.includes('BRANDS WHO ARE PART');
    const hasPricing = bodyText.includes('Studio') || bodyText.includes('Scale');
    const has86 = bodyText.includes('86');
    return {
      scrollHeight: document.body.scrollHeight,
      canvases,
      videos,
      iframes,
      hasWeListen,
      hasWeImagine,
      hasDiscovery,
      hasBrands,
      hasPricing,
      has86,
      imgCount: document.querySelectorAll('img').length,
      svgCount: document.querySelectorAll('svg').length,
    };
  });

  console.log('Live site info:', JSON.stringify(info, null, 2));

  const hosts = new Set(requests.map((r) => {
    try { return new URL(r.url).hostname; } catch { return 'other'; }
  }));
  console.log('Hosts:', Array.from(hosts));
  console.log('Total requests:', requests.length, 'Failed:', failed.length);

  const cmsReqs = requests.filter((r) => r.url.includes('.framercms'));
  console.log('CMS requests:', cmsReqs.length);
  for (const c of cmsReqs.slice(0, 15)) {
    console.log(' ', c.status, c.url);
  }

  const nonFramer = requests.filter(
    (r) => !r.url.includes('framerusercontent.com') && !r.url.includes('framer.com') && !r.url.includes('createstudio.framer.media')
  );
  console.log('Other host requests:', nonFramer.map((r) => `${r.status} ${r.url}`));

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
