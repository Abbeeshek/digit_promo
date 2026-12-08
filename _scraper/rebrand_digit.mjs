import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'assets', 'framerusercontent.com', 'sites', '6Ny225Me8VRqk2faQuRkJE');

const modifiedFiles = [];

function replaceAllProtectWidget(str, pairs) {
  // Protect `Get Template Widget · Create®` so CSS selector & widget name stay untouched
  const WIDGET_KEY = 'Get Template Widget · Create®';
  const SENTINEL = '__GET_TEMPLATE_WIDGET_CREATE_SENTINEL__';
  let out = str.split(WIDGET_KEY).join(SENTINEL);
  for (const [from, to] of pairs) {
    if (out.includes(from)) {
      out = out.split(from).join(to);
    }
  }
  return out.split(SENTINEL).join(WIDGET_KEY);
}

// 1. Update SVG Logo: aJxLydBlZv1oYCCj63OZdiRqLuQ.svg
const svgPath = path.join(ROOT, 'assets', 'framerusercontent.com', 'assets', 'aJxLydBlZv1oYCCj63OZdiRqLuQ.svg');
const newSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="138" height="36" viewBox="0 0 138 36" fill="none"><text x="2" y="29" fill="#FF6042" font-family="Figtree, Inter, system-ui, -apple-system, sans-serif" font-size="34" font-weight="700" letter-spacing="-0.04em">digit®</text></svg>\n`;
fs.writeFileSync(svgPath, newSvg, 'utf8');
modifiedFiles.push(path.relative(ROOT, svgPath));

// 2. Update .mjs bundles
const mjsTargets = {
  '0HlB3l8jByvI5_5EXhBVMjiXPP4_hzzEpQvFrIi9QV4.B_e4VZ1P.mjs': [
    ['Create®', 'Digit®'],
    ['Create’s', 'Digit’s'],
  ],
  '127n6WuvhIvvnsDQecUAnJF65idkQMhjgqmcavSaKJ0.DY_H7Z3N.mjs': [
    ['Create®', 'Digit®'],
  ],
  'F_hmSGVAr27I6g6pnx3GfZmV1Vd2T4KSSVcan0Z765Y.BNEHZd8h.mjs': [
    ['Create®', 'Digit®'],
    ['hello@create.com', 'hello@digit.com'],
  ],
  'HCquZ_cJ7aLFYhubN1GROB-Qmq9d3PnSIwFAqj869YE.BTkg1hJw.mjs': [
    ['Create®', 'Digit®'],
  ],
  'Isnu5SPzMl73R5cpZVzL66ZwMW4omEIsDSf93X2iu2Y.C3vNbtCS.mjs': [
    ['Create®', 'Digit®'],
  ],
  'shared-lib.B5VobLhP.mjs': [
    ['Create®', 'Digit®'],
  ],
  'toplevel-deps.ehhi5742.mjs': [
    ['Go to Create home', 'Go to Digit home'],
    ['Create®', 'Digit®'],
    ['Create’s', 'Digit’s'],
    ['©2025 Create Studio', '©2025 Digit Studio'],
    ['Create Studio', 'Digit Studio'],
    ['hello@createme.com', 'hello@digit.com'],
    ['hello@create.com', 'hello@digit.com'],
    ['children:`Create`}),`\\\\Studio`', 'children:`Digit`}),`\\\\Studio`'],
  ],
  'uiWsTKIha.De5-W9wU.mjs': [
    ['Create Design Studio', 'Digit Design Studio'],
  ],
  'w75Cdifn-55MsUNedpAIYNpiedAXoSFwc3sAQAG3uJc.X-6D62RW.mjs': [
    ['children:`Create`}),`\\\\Studio`', 'children:`Digit`}),`\\\\Studio`'],
    ['Create®', 'Digit®'],
    ['tobias@create.com', 'tobias@digit.com'],
    ['amelia@create.co', 'amelia@digit.co'],
    ['sofia@create.co', 'sofia@digit.co'],
    ['lucas@create.co', 'lucas@digit.co'],
    ['working with Create,', 'working with Digit,'],
    ['does Create take on?', 'does Digit take on?'],
  ],
  'ybMNbBxKN.B9Kidh3K.mjs': [
    ['Go to Create home', 'Go to Digit home'],
  ],
};

for (const [file, pairs] of Object.entries(mjsTargets)) {
  const full = path.join(SITE_DIR, file);
  const orig = fs.readFileSync(full, 'utf8');
  const next = replaceAllProtectWidget(orig, pairs);
  if (next !== orig) {
    fs.writeFileSync(full, next, 'utf8');
    modifiedFiles.push(path.relative(ROOT, full));
  }
}

// 3. Byte-length-preserving replacements in .framercms files
function replaceBytesExact(buf, fromStr, toStr) {
  const fromBuf = Buffer.from(fromStr, 'utf8');
  const toBuf = Buffer.from(toStr, 'utf8');
  if (fromBuf.length !== toBuf.length) {
    throw new Error(`Byte length mismatch: "${fromStr}" (${fromBuf.length}) vs "${toStr}" (${toBuf.length})`);
  }
  const out = Buffer.from(buf);
  let pos = 0;
  let count = 0;
  while ((pos = out.indexOf(fromBuf, pos)) !== -1) {
    toBuf.copy(out, pos);
    pos += toBuf.length;
    count++;
  }
  return { out, count };
}

const cmsTargets = [
  {
    rel: 'assets/framerusercontent.com/cms/ridFyj6jESqEWjAEuiov/mMYP51EGE2Ur1lxWKpgP/gzguLlDaA-chunk-default-0.framercms',
    from: '©2025 Create',
    to: '©2025 Digit ',
  },
  {
    rel: 'assets/framerusercontent.com/cms/sj3QwtUef72dGx1Hkk8W/PAH9gfnpNihgCTR7lzhq/PuvR7bUan-chunk-default-0.framercms',
    from: 'Create®',
    to: 'Digit® ',
  },
  {
    rel: 'assets/framerusercontent.com/cms/sj3QwtUef72dGx1Hkk8W/PAH9gfnpNihgCTR7lzhq/PuvR7bUan-indexes-default-0.framercms',
    from: 'Create®',
    to: 'Digit® ',
  },
];

for (const item of cmsTargets) {
  const full = path.join(ROOT, item.rel);
  const orig = fs.readFileSync(full);
  const { out, count } = replaceBytesExact(orig, item.from, item.to);
  if (out.length !== orig.length) {
    throw new Error(`Length changed on ${item.rel}`);
  }
  if (count > 0) {
    fs.writeFileSync(full, out);
    modifiedFiles.push(item.rel);
  }
  console.log(`CMS ${path.basename(full)}: replaced ${count} occurrences (len=${out.length})`);
}

// 4. Update all .html files
const htmlPairs = [
  ['>Create</span>\\Studio', '>Digit</span>\\Studio'],
  ['©2025 Create —', '©2025 Digit  —'],
  // Match PuvR7bUan CMS trailing space in case study blurbs
  ['Create® was ', 'Digit®  was '],
  ['Create®', 'Digit®'],
  ['Create’s', 'Digit’s'],
  ['Create Studio', 'Digit Studio'],
  ['Create Design Studio', 'Digit Design Studio'],
  ['hello@createme.com', 'hello@digit.com'],
  ['hello@create.com', 'hello@digit.com'],
  ['tobias@create.com', 'tobias@digit.com'],
  ['amelia@create.co', 'amelia@digit.co'],
  ['sofia@create.co', 'sofia@digit.co'],
  ['lucas@create.co', 'lucas@digit.co'],
  ['working with Create,', 'working with Digit,'],
  ['does Create take on?', 'does Digit take on?'],
  ['Go to Create home', 'Go to Digit home'],
];

function walkHtml(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'assets' || e.name === '_scraper' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p);
    else if (e.name.endsWith('.html')) {
      const orig = fs.readFileSync(p, 'utf8');
      const next = replaceAllProtectWidget(orig, htmlPairs);
      if (next !== orig) {
        fs.writeFileSync(p, next, 'utf8');
        modifiedFiles.push(path.relative(ROOT, p));
      }
    }
  }
}
walkHtml(ROOT);

console.log(`Rebranding complete. Modified ${modifiedFiles.length} files:`);
for (const f of modifiedFiles) console.log(' -', f);
