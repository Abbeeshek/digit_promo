import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const mjsPath = path.join(
  ROOT,
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/w75Cdifn-55MsUNedpAIYNpiedAXoSFwc3sAQAG3uJc.X-6D62RW.mjs'
);
let mjs = fs.readFileSync(mjsPath, 'utf8');

// 1. Pass extraFeatures from fm(e) -> um and from Im -> fm
const fmPropTarget = 'variant:am[T.variant]??T.variant??`Znfvi9f6H`,';
if (!mjs.includes(fmPropTarget)) throw new Error('fmPropTarget not found');
mjs = mjs.replace(
  fmPropTarget,
  fmPropTarget + 'extraFeatures:T.extraFeatures,'
);

const umDestructTarget = 'variant:f,HwmmY4jdL:m,';
if (!mjs.includes(umDestructTarget)) throw new Error('umDestructTarget not found');
mjs = mjs.replace(
  umDestructTarget,
  'variant:f,extraFeatures:_ef,HwmmY4jdL:m,'
);

// 2. Conditionally render Feature 1..7 only when non-empty, and append _ef items
const f1Target = '/*#__PURE__*/ y(P.div,{className:`framer-1a34mml`,"data-framer-name":`Feature 1`,';
const f2Target = '/*#__PURE__*/ y(P.div,{className:`framer-1kqmnc1`,"data-framer-name":`Feature 2`,';
const f3Target = '/*#__PURE__*/ y(P.div,{className:`framer-105blmh`,"data-framer-name":`Feature 3`,';
const f4Target = '/*#__PURE__*/ y(P.div,{className:`framer-sf1dd1`,"data-framer-name":`Feature 4`,';
const f5Target = '/*#__PURE__*/ y(P.div,{className:`framer-1ytgwwa`,"data-framer-name":`Feature 5`,';
const f6Target = '/*#__PURE__*/ y(P.div,{className:`framer-1ug0yp7`,"data-framer-name":`Feature 6`,';
const f7Target = '/*#__PURE__*/ y(P.div,{className:`framer-kwlr6b`,"data-framer-name":`Feature 7`,';
const stripesAfterF7 = '/*#__PURE__*/ b(je,{background:{alt:``,backgroundSize:1,fit:`tile`,';

for (const t of [f1Target, f2Target, f3Target, f4Target, f5Target, f6Target, f7Target, stripesAfterF7]) {
  if (!mjs.includes(t)) throw new Error('Missing feature target: ' + t);
}

mjs = mjs.replace(f1Target, 'E&&' + f1Target);
mjs = mjs.replace(f2Target, 'D&&' + f2Target);
mjs = mjs.replace(f3Target, 'O&&' + f3Target);
mjs = mjs.replace(f4Target, 'te&&' + f4Target);
mjs = mjs.replace(f5Target, 'ne&&' + f5Target);
mjs = mjs.replace(f6Target, 'k&&' + f6Target);
mjs = mjs.replace(f7Target, 'A&&' + f7Target);

const extraFeaturesJsx =
  '...(_ef||[]).map((_ft,_fi)=>/*#__PURE__*/ y(P.div,{key:`ef-${_fi}`,className:`framer-sf1dd1`,layoutDependency:G,children:[/*#__PURE__*/ b(Jt,{animated:!0,className:`framer-1a5q5vo`,"data-framer-name":`Icon`,layoutDependency:G,style:{"--1e6nj93":`var(--token-f04f968d-788c-4379-aedc-9383b31237cf, rgb(213, 215, 222))`}}),/*#__PURE__*/ b(R,{__fromCanvasComponent:!0,children:/*#__PURE__*/ b(c,{children:/*#__PURE__*/ b(P.p,{className:`framer-styles-preset-1v261t3`,"data-styles-preset":`Qvj45wihL`,dir:`auto`,style:{"--framer-text-alignment":`left`,"--framer-text-color":`var(--extracted-r6o4lv, var(--token-fbea26c7-8757-4c66-adde-b08e26f9e38c, rgb(92, 96, 99)))`},children:_ft})}),className:`framer-w2xtl3`,fonts:[`Inter`],layoutDependency:G,style:{"--extracted-r6o4lv":`var(--token-fbea26c7-8757-4c66-adde-b08e26f9e38c, rgb(92, 96, 99))`,"--framer-link-text-color":`rgb(0, 153, 255)`,"--framer-link-text-decoration":`underline`},text:_ft,verticalAlignment:`top`,withExternalLayout:!0})]})),';

mjs = mjs.replace(stripesAfterF7, extraFeaturesJsx + stripesAfterF7);

// 3. Replace indList with exact 4 Individual cards (exact features, milestones, Core image, GET STARTED CTA, 01-04 index)
const indStart = mjs.indexOf('indList=(base)=>(');
const indEnd = mjs.indexOf(',mapCo=(arr,off)=>');
if (indStart === -1 || indEnd === -1 || indEnd <= indStart) {
  throw new Error('Could not locate indList block');
}

const newIndList = `indList=()=>([
  {
    id:'ind-1',
    iHFN7DmS1:'Starter',
    lBhajSmkj:'INDIVIDUAL STARTER',
    vMvo1XIGI:'For solo creators, founders & personal projects',
    Fdx1GwWEf:'₹1,000',
    XH1hPU9Gb:'₹2,500',
    GcwaGQMwh:'SAVE 60%',
    UUhiEiafC:'Simple, fast, and effective, so you can focus on launching your personal project.',
    NV9I1I2pe:'Brand & identity starter kit',
    SYMVXDZGC:'Website design (core pages)',
    LlXS0zpck:'Standard revisions',
    X7MfLxhPT:'',
    zmpSCuUr2:'',
    PzoApR0Tb:'',
    vns0aqqLG:'',
    extraFeatures:[],
    E7HxawWm7:'Clear milestones from start to finish',
    jHxua6oP2:'We keep you in the loop',
    OwXi0qeUJ:'Feedback built into the process',
    hibHiEn7j:'1-2 weeks',
    If9HxxDlc:'GET STARTED',
    G3TYkjomk:'01',
    koiCG1MjA:indImg,
    jEMAfOIZS:!0
  },
  {
    id:'ind-2',
    iHFN7DmS1:'Essential',
    lBhajSmkj:'INDIVIDUAL PLUS',
    vMvo1XIGI:'For creators & solo founders scaling up',
    Fdx1GwWEf:'₹3,000',
    XH1hPU9Gb:'₹5,000',
    GcwaGQMwh:'SAVE 40%',
    UUhiEiafC:'A complete package with flexibility, full website design, and SEO essentials.',
    NV9I1I2pe:'Brand & identity kit',
    SYMVXDZGC:'Full website design',
    LlXS0zpck:'UI/UX flow & product design',
    X7MfLxhPT:'Standard revisions',
    zmpSCuUr2:'SEO setup essentials',
    PzoApR0Tb:'',
    vns0aqqLG:'',
    extraFeatures:[],
    E7HxawWm7:'Deeper design coverage for complex needs',
    jHxua6oP2:'Unlimited adjustments before launch',
    OwXi0qeUJ:'Faster responses when you need us most',
    hibHiEn7j:'2-3 weeks',
    If9HxxDlc:'GET STARTED',
    G3TYkjomk:'02',
    koiCG1MjA:indImg,
    jEMAfOIZS:!0
  },
  {
    id:'ind-3',
    iHFN7DmS1:'Pro',
    lBhajSmkj:'INDIVIDUAL PRO',
    vMvo1XIGI:'For high-impact personal brands',
    Fdx1GwWEf:'₹5,000',
    XH1hPU9Gb:'₹10,000',
    GcwaGQMwh:'SAVE 50%',
    UUhiEiafC:'Advanced SEO optimization, final handoff files, and priority support for solo launches.',
    NV9I1I2pe:'Brand & identity kit',
    SYMVXDZGC:'Full website design',
    LlXS0zpck:'UI/UX flow & product design',
    X7MfLxhPT:'Standard revisions',
    zmpSCuUr2:'SEO setup essentials',
    PzoApR0Tb:'Advanced SEO optimization',
    vns0aqqLG:'Final handoff files',
    extraFeatures:['Priority support'],
    E7HxawWm7:'Scalable solutions designed for growth',
    jHxua6oP2:'Dedicated manager guiding every stage with integrations',
    OwXi0qeUJ:'Long-term support beyond launch',
    hibHiEn7j:'3-4 weeks',
    If9HxxDlc:'GET STARTED',
    G3TYkjomk:'03',
    koiCG1MjA:indImg,
    jEMAfOIZS:!0
  },
  {
    id:'ind-4',
    iHFN7DmS1:'Enterprise',
    lBhajSmkj:'INDIVIDUAL SCALE',
    vMvo1XIGI:'For flagship solo digital products',
    Fdx1GwWEf:'₹10,000',
    XH1hPU9Gb:'₹15,000',
    GcwaGQMwh:'SAVE 33%',
    UUhiEiafC:'Large-scale CMS website, performance optimization, and enterprise-level handoff.',
    NV9I1I2pe:'Brand & identity kit',
    SYMVXDZGC:'Full website design',
    LlXS0zpck:'UI/UX flow & product design',
    X7MfLxhPT:'Standard revisions',
    zmpSCuUr2:'SEO setup essentials',
    PzoApR0Tb:'Advanced SEO optimization',
    vns0aqqLG:'Final handoff files',
    extraFeatures:['Priority support','Large-scale website with CMS','Performance optimization & ongoing support','Enterprise-level handoff'],
    E7HxawWm7:'Custom architecture built for high-traffic scale',
    jHxua6oP2:'Priority direct access & end-to-end technical execution',
    OwXi0qeUJ:'Dedicated post-launch optimization & growth partnership',
    hibHiEn7j:'4-6 weeks',
    If9HxxDlc:'GET STARTED',
    G3TYkjomk:'04',
    koiCG1MjA:indImg,
    jEMAfOIZS:!0
  }
])`.replace(/\s+/g, ' ');

mjs = mjs.slice(0, indStart) + newIndList + mjs.slice(indEnd);

// 4. Pass extraFeatures from Im's Plan Opened and Plans fm() calls
mjs = mjs.replace(
  '/*#__PURE__*/ b(fm,{aCoxkjNID:D,',
  '/*#__PURE__*/ b(fm,{extraFeatures:pricingCat===`individual`?indList()[0].extraFeatures:void 0,aCoxkjNID:D,'
);
// In Plans (Am), destructure extraFeatures:_efItem and pass it
const plansMapDestruct = 'vns0aqqLG:S,X7MfLxhPT:C,XH1hPU9Gb:w,zmpSCuUr2:T},D)=>(';
if (!mjs.includes(plansMapDestruct)) throw new Error('plansMapDestruct not found');
mjs = mjs.replace(
  plansMapDestruct,
  'extraFeatures:_efItem,vns0aqqLG:S,X7MfLxhPT:C,XH1hPU9Gb:w,zmpSCuUr2:T},D)=>('
);
mjs = mjs.replace(
  '/*#__PURE__*/ b(fm,{aCoxkjNID:T,',
  '/*#__PURE__*/ b(fm,{extraFeatures:_efItem,aCoxkjNID:T,'
);

fs.writeFileSync(mjsPath, mjs, 'utf8');
console.log('Polished Individual cards in w75Cdifn.mjs cleanly.');
