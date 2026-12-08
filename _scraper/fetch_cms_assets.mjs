import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CMS_DIR = path.join(ROOT, 'assets', 'framerusercontent.com', 'cms');

async function main() {
  const urls = new Set();
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.framercms')) {
        const raw = fs.readFileSync(full, 'latin1');
        const matches = raw.match(/https:\/\/framerusercontent\.com\/(?:images|assets)\/[A-Za-z0-9_.-]+/g);
        if (matches) {
          for (const m of matches) urls.add(m);
        }
      }
    }
  }
  walk(CMS_DIR);

  console.log(`Found ${urls.size} asset URLs inside .framercms files.`);
  let downloaded = 0;
  for (const url of urls) {
    const u = new URL(url);
    const dest = path.join(ROOT, 'assets', u.hostname, u.pathname.slice(1));
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`Failed ${res.status}: ${url}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    downloaded++;
    console.log(`Downloaded ${u.pathname} (${buf.length} bytes)`);
  }
  console.log(`Done. Newly downloaded: ${downloaded}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
