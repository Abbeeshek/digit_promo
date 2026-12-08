import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const STYLE_TAG = `<style id="hide-template-widget">[data-framer-name="Get Template Widget · Create®"],.framer-1eedofy-container{display:none!important;visibility:hidden!important;pointer-events:none!important;}</style>`;

let updatedHtml = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'assets' || entry.name === '_scraper' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.html')) {
      let html = fs.readFileSync(full, 'utf8');
      if (html.includes('id="hide-template-widget"')) continue;
      if (html.includes('</head>')) {
        html = html.replace('</head>', `${STYLE_TAG}</head>`);
        fs.writeFileSync(full, html, 'utf8');
        updatedHtml++;
        console.log('Updated:', path.relative(ROOT, full));
      }
    }
  }
}

walk(ROOT);
console.log(`Total HTML files updated: ${updatedHtml}`);
