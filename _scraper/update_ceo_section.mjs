import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// 1. Copy uploaded CEO portrait image into local assets/framerusercontent.com/images/
const uploadedImg = 'C:/Users/HP/.gemini/antigravity/brain/866b56ab-4fb7-4342-bf52-e4abbc282057/.user_uploaded/media_1796709661283_600edce2.jpg';
const localImgPath = path.join(ROOT, 'assets', 'framerusercontent.com', 'images', 'abbeeshek-ceo.jpg');
fs.copyFileSync(uploadedImg, localImgPath);
console.log('Saved CEO portrait to:', path.relative(ROOT, localImgPath));

const mjsFiles = [
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/w75Cdifn-55MsUNedpAIYNpiedAXoSFwc3sAQAG3uJc.X-6D62RW.mjs',
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/F_hmSGVAr27I6g6pnx3GfZmV1Vd2T4KSSVcan0Z765Y.BNEHZd8h.mjs',
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/Isnu5SPzMl73R5cpZVzL66ZwMW4omEIsDSf93X2iu2Y.C3vNbtCS.mjs',
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/127n6WuvhIvvnsDQecUAnJF65idkQMhjgqmcavSaKJ0.DY_H7Z3N.mjs',
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/HCquZ_cJ7aLFYhubN1GROB-Qmq9d3PnSIwFAqj869YE.BTkg1hJw.mjs',
];

for (const rel of mjsFiles) {
  const full = path.join(ROOT, rel);
  let c = fs.readFileSync(full, 'utf8');

  c = c.split('PXpi5ysxMBfTUPGvxbTzZpMDQ.jpeg').join('abbeeshek-ceo.jpg');
  c = c.split('children:`Tobias Neumann`').join('children:`Abbeeshek Prabhu SR`');
  c = c.split('children:`9 years`').join('children:`3 years`');
  c = c.split('120+ projects delivered').join('20+ projects delivered');
  c = c.split('2016 — 2025').join('2025 — 2027');

  fs.writeFileSync(full, c, 'utf8');
  console.log('Updated MJS:', rel);
}

const htmlFiles = [
  'index.html',
  'work/index.html',
  'studio/index.html',
  'whispers/index.html',
  'contact/index.html',
];

for (const rel of htmlFiles) {
  const full = path.join(ROOT, rel);
  let h = fs.readFileSync(full, 'utf8');

  // 1. Portrait image
  h = h.split('PXpi5ysxMBfTUPGvxbTzZpMDQ.jpeg').join('abbeeshek-ceo.jpg');

  // 2. CEO Name ONLY inside framer-jlxsd9 (leaving Team card Tobias Neumann untouched)
  h = h.replace(
    /(class="framer-jlxsd9"[^>]*>[\s\S]{0,300}?>)Tobias Neumann(<\/p>)/g,
    '$1Abbeeshek Prabhu SR$2'
  );

  // 3. 9 years -> 3 years inside framer-14danh6
  h = h.replace(
    /(class="framer-14danh6"[^>]*>[\s\S]{0,400}?>)9(<\/span>[\s\S]{0,160}?>years<\/span>)/g,
    '$13$2'
  );

  // 4. 120+ projects delivered -> 20+ projects delivered
  h = h.split('120+ projects delivered').join('20+ projects delivered');

  // 5. 2016 — 2025 -> 2025 — 2027
  h = h.split('2016 — 2025').join('2025 — 2027');

  fs.writeFileSync(full, h, 'utf8');
  console.log('Updated HTML:', rel);
}
