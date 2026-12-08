import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MODULES_DIR = path.join(ROOT, 'assets', 'framerusercontent.com', 'modules');
const CMS_DIR = path.join(ROOT, 'assets', 'framerusercontent.com', 'cms');

async function main() {
  // 1. Find all .framercms references in modules/*/*.js
  const cmsPaths = new Set();
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
        const content = fs.readFileSync(full, 'utf8');
        const matches = content.match(/\.\/([A-Za-z0-9_-]+-(?:chunk|indexes)-default-\d+\.framercms)/g);
        if (matches) {
          const relDir = path.relative(MODULES_DIR, dir).replace(/\\/g, '/');
          for (const m of matches) {
            const fname = m.slice(2);
            cmsPaths.add(`${relDir}/${fname}`);
          }
        }
      }
    }
  }
  walk(MODULES_DIR);

  console.log(`Found ${cmsPaths.size} .framercms files to fetch in full:`);
  for (const rel of cmsPaths) {
    const url = `https://framerusercontent.com/cms/${rel}`;
    const dest = path.join(CMS_DIR, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    console.log(`Fetching ${url} ...`);
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`  Failed ${res.status} for ${url}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    console.log(`  Saved ${dest} (${buf.length} bytes)`);
  }

  // 2. Patch bootstrap.*.js userContent and modulesCDN
  const framerStaticDir = path.join(ROOT, 'assets', 'framerusercontent.com', 'sites');
  function patchBootstrap(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) patchBootstrap(full);
      else if (entry.name.startsWith('bootstrap.') && entry.name.endsWith('.js')) {
        let txt = fs.readFileSync(full, 'utf8');
        const orig = txt;
        txt = txt.replace(
          'userContent: "https://framerusercontent.com"',
          'userContent: "/assets/framerusercontent.com"'
        );
        txt = txt.replace(
          'modulesCDN: "https://framerusercontent.com/modules"',
          'modulesCDN: "/assets/framerusercontent.com/modules"'
        );
        if (txt !== orig) {
          fs.writeFileSync(full, txt, 'utf8');
          console.log(`Patched ${full}`);
        }
      }
    }
  }
  patchBootstrap(framerStaticDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
