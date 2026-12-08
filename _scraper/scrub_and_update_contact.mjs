import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const modified = new Set();

function replaceBytesExact(buf, fromStr, toStr) {
  const fromBuf = Buffer.from(fromStr, 'utf8');
  const toBuf = Buffer.from(toStr, 'utf8');
  if (fromBuf.length !== toBuf.length) {
    throw new Error(`Byte mismatch: ${fromStr} (${fromBuf.length}) vs ${toStr} (${toBuf.length})`);
  }
  const out = Buffer.from(buf);
  let pos = 0, count = 0;
  while ((pos = out.indexOf(fromBuf, pos)) !== -1) {
    toBuf.copy(out, pos);
    pos += toBuf.length;
    count++;
  }
  return { out, count };
}

// 1. Byte-preserving .framercms updates (2025 -> 2027)
const cmsFiles = [
  'assets/framerusercontent.com/cms/ridFyj6jESqEWjAEuiov/mMYP51EGE2Ur1lxWKpgP/gzguLlDaA-chunk-default-0.framercms',
  'assets/framerusercontent.com/cms/sj3QwtUef72dGx1Hkk8W/PAH9gfnpNihgCTR7lzhq/PuvR7bUan-chunk-default-0.framercms',
  'assets/framerusercontent.com/cms/sj3QwtUef72dGx1Hkk8W/PAH9gfnpNihgCTR7lzhq/PuvR7bUan-indexes-default-0.framercms',
];
for (const rel of cmsFiles) {
  const full = path.join(ROOT, rel);
  const orig = fs.readFileSync(full);
  const { out, count } = replaceBytesExact(orig, '2025', '2027');
  if (count > 0) {
    fs.writeFileSync(full, out);
    modified.add(rel);
    console.log(`CMS ${path.basename(full)}: replaced ${count} x 2025 -> 2027`);
  }
}

// 2. Update .mjs bundles under sites/6Ny225Me8VRqk2faQuRkJE/
const siteDir = path.join(ROOT, 'assets', 'framerusercontent.com', 'sites', '6Ny225Me8VRqk2faQuRkJE');
const OLD_META_DESC = 'Digit® is a premium Framer template built for creators, studios, and agencies who care about design that performs. Inspired by Swiss structure and real agency workflows, it’s flexible, CMS-ready, and easy to customise.';
const NEW_META_DESC = 'Digit® is a digital design studio crafting high-performing brands, websites, and digital products. Inspired by Swiss structure and real agency workflows, we deliver work that performs.';

for (const fname of fs.readdirSync(siteDir)) {
  if (!fname.endsWith('.mjs')) continue;
  const full = path.join(siteDir, fname);
  let c = fs.readFileSync(full, 'utf8');
  const orig = c;

  // Meta description
  c = c.split(OLD_META_DESC).join(NEW_META_DESC);

  // Tamas / Framer template / framerpod / MORE TEMPLATES
  c = c.split(' — Designed by Tamas').join('');
  c = c.split('"aria-label":`Designed by Tamas`').join('"aria-label":`Digit Studio`');
  c = c.split('https://x.com/tamasbodo').join('https://x.com');
  c = c.split('x.com/tamasbodo').join('x.com');
  c = c.split('Framer template').join('digital studio');
  c = c.split('https://framerpod.com').join('./contact');
  c = c.split('https://www.framerpod.com').join('./contact');

  // Address & Phone (toplevel-deps.ehhi5742.mjs)
  c = c.split('`Digit Studio`}),` LLC.`,/*#__PURE__*/ S(`br`,{}),`567 Sunset Blvd, `,/*#__PURE__*/ S(`br`,{}),`Suite 501`')
       .join('`Digit Studio`}),/*#__PURE__*/ S(`br`,{}),`No 101, 2nd Floor, P.H. Road`');
  c = c.split('`Digit Studio`}),` LLC.`,/*#__PURE__*/ S(`br`,{}),`8 Sunset Blvd, Office 5`')
       .join('`Digit Studio`}),/*#__PURE__*/ S(`br`,{}),`No 101, 2nd Floor, P.H. Road`');
  c = c.split('Los Angeles, CA 90026').join('Nerkundram, Ch-107');
  c = c.split('tel:(310) 555-0165').join('tel:+917339241359');
  c = c.split('(310) 555-0165').join('+91 7339241359');

  // Visible 2025 -> 2027
  c = c.split('©2025').join('©2027');
  c = c.split('Agency 2025').join('Agency 2027');
  c = c.split('Awards 2025').join('Awards 2027');
  c = c.split('Launches 2025').join('Launches 2027');
  c = c.split('Platforms 2025').join('Platforms 2027');
  c = c.split('July 30, 2025').join('July 30, 2027');
  c = c.split('Showreel 2025').join('Showreel 2027');

  if (c !== orig) {
    fs.writeFileSync(full, c, 'utf8');
    modified.add(path.relative(ROOT, full));
  }
}

// 3. Update all .html files
const HIDE_CREDITS_CSS = `<style id="scrub-credits-css">.framer-itj5ao-container,[aria-label*="Designed by Tamas"],[aria-label*="Framer template"],a[href*="framerpod.com"]{display:none!important;visibility:hidden!important;pointer-events:none!important}</style>`;

function walkHtml(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'assets' || e.name === '_scraper' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p);
    else if (e.name.endsWith('.html')) {
      let h = fs.readFileSync(p, 'utf8');
      const orig = h;

      if (!h.includes('id="scrub-credits-css"')) {
        h = h.replace('</head>', `${HIDE_CREDITS_CSS}</head>`);
      }

      // Meta description & template/Tamas text
      h = h.split(OLD_META_DESC).join(NEW_META_DESC);
      h = h.split('Framer template — Designed by Tamas').join('Digit Studio');
      h = h.split(' — Designed by Tamas').join('');
      h = h.split('Designed by Tamas').join('Digit Studio');
      h = h.split('https://x.com/tamasbodo').join('https://x.com');
      h = h.split('https://framerpod.com').join('./contact');
      h = h.split('https://www.framerpod.com').join('./contact');

      // Address & Phone
      h = h.split('Digit Studio</strong> LLC.<br class="framer-text">8 Sunset Blvd, Office 5').join('Digit Studio</strong><br class="framer-text">No 101, 2nd Floor, P.H. Road');
      h = h.split('Digit Studio</strong> LLC.<br class="framer-text">567 Sunset Blvd, <br class="framer-text">Suite 501').join('Digit Studio</strong><br class="framer-text">No 101, 2nd Floor, P.H. Road');
      h = h.split('Los Angeles, CA 90026').join('Nerkundram, Ch-107');
      h = h.split('tel:(310) 555-0165').join('tel:+917339241359');
      h = h.split('(310) 555-0165').join('+91 7339241359');

      // Visible 2025 -> 2027
      h = h.split('©2025').join('©2027');
      h = h.split('Agency 2025').join('Agency 2027');
      h = h.split('Awards 2025').join('Awards 2027');
      h = h.split('Launches 2025').join('Launches 2027');
      h = h.split('Platforms 2025').join('Platforms 2027');
      h = h.split('July 30, 2025').join('July 30, 2027');
      h = h.split('Showreel 2025').join('Showreel 2027');

      if (h !== orig) {
        fs.writeFileSync(p, h, 'utf8');
        modified.add(path.relative(ROOT, p));
      }
    }
  }
}
walkHtml(ROOT);

console.log(`Done. Modified ${modified.size} files:`);
for (const f of modified) console.log(' -', f);
