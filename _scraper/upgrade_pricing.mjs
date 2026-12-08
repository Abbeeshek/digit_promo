import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// ============================================================================
// 1. Update w75Cdifn-55MsUNedpAIYNpiedAXoSFwc3sAQAG3uJc.X-6D62RW.mjs
// ============================================================================
const mjsPath = path.join(
  ROOT,
  'assets/framerusercontent.com/sites/6Ny225Me8VRqk2faQuRkJE/w75Cdifn-55MsUNedpAIYNpiedAXoSFwc3sAQAG3uJc.X-6D62RW.mjs'
);
let mjs = fs.readFileSync(mjsPath, 'utf8');

// 1a. Add textDecoration: 'line-through' to original price PHAHvB60W (framer-1457kwy)
const origPriceTarget =
  'layoutId:`PHAHvB60W`,style:{"--extracted-r6o4lv":`var(--token-fbea26c7-8757-4c66-adde-b08e26f9e38c, rgb(92, 96, 99))`,"--framer-link-text-color":`rgb(0, 153, 255)`,"--framer-link-text-decoration":`underline`,opacity:.6}';
const origPriceRepl =
  'layoutId:`PHAHvB60W`,style:{"--extracted-r6o4lv":`var(--token-fbea26c7-8757-4c66-adde-b08e26f9e38c, rgb(92, 96, 99))`,"--framer-link-text-color":`rgb(0, 153, 255)`,"--framer-link-text-decoration":`underline`,opacity:.6,textDecoration:`line-through`}';
if (!mjs.includes(origPriceTarget)) throw new Error('Could not find PHAHvB60W in mjs');
mjs = mjs.replace(origPriceTarget, origPriceRepl);

// 1b. Inject pricingCat state + helper functions inside Im
const imStartTarget =
  'E=Fm(e,T),D=V(ym);return pe(),/*#__PURE__*/ b(M,{id:u??i,children:';
const imHelperCode = `E=Fm(e,T),D=V(ym),[pricingCat,setPricingCat]=h('company'),coOv=[{Fdx1GwWEf:'₹25,000',XH1hPU9Gb:'₹40,000',GcwaGQMwh:'SAVE 38%'},{Fdx1GwWEf:'₹40,000',XH1hPU9Gb:'₹70,000',GcwaGQMwh:'SAVE 43%'},{Fdx1GwWEf:'₹60,000',XH1hPU9Gb:'₹1,00,000',GcwaGQMwh:'SAVE 40%'}],indImg={pixelHeight:563,pixelWidth:750,src:'/assets/framerusercontent.com/images/rdZyayoCvYwSSSt6UhP5GPn8fA.jpg?width=750&height=563'},indList=(base)=>([{id:'ind-1',uz_pVkHKO:'Starter',lBhajSmkj:'INDIVIDUAL STARTER',iHFN7DmS1:'For solo creators & personal projects',Fdx1GwWEf:'₹1,000',XH1hPU9Gb:'₹2,500',GcwaGQMwh:'SAVE 60%',UUhiEiafC:'A focused starter package to launch your personal brand or portfolio fast.',NV9I1I2pe:'Brand & identity starter kit',SYMVXDZGC:'Website design (core pages)',LlXS0zpck:'',X7MfLxhPT:'',zmpSCuUr2:'',PzoApR0Tb:'',vns0aqqLG:'',E7HxawWm7:'Clear milestones from start to finish',jHxua6oP2:'We keep you in the loop',OwXi0qeUJ:'Feedback built into the process',hibHiEn7j:'1-2 weeks',If9HxxDlc:'01',koiCG1MjA:base?.koiCG1MjA||indImg,G3TYkjomk:base?.G3TYkjomk||'https://digit.studio',jEMAfOIZS:!0},{id:'ind-2',uz_pVkHKO:'Essential',lBhajSmkj:'INDIVIDUAL PLUS',iHFN7DmS1:'For creators & solo founders scaling up',Fdx1GwWEf:'₹3,000',XH1hPU9Gb:'₹5,000',GcwaGQMwh:'SAVE 40%',UUhiEiafC:'Complete design, UI/UX flows, and SEO essentials for growing solo projects.',NV9I1I2pe:'Brand & identity kit',SYMVXDZGC:'Full website design',LlXS0zpck:'UI/UX flow & product design',X7MfLxhPT:'Basic SEO setup',zmpSCuUr2:'',PzoApR0Tb:'',vns0aqqLG:'',E7HxawWm7:'Clear milestones from start to finish',jHxua6oP2:'We keep you in the loop',OwXi0qeUJ:'Feedback built into the process',hibHiEn7j:'2-3 weeks',If9HxxDlc:'02',koiCG1MjA:base?.koiCG1MjA||indImg,G3TYkjomk:base?.G3TYkjomk||'https://digit.studio',jEMAfOIZS:!0},{id:'ind-3',uz_pVkHKO:'Pro',lBhajSmkj:'INDIVIDUAL PRO',iHFN7DmS1:'For high-impact personal brands',Fdx1GwWEf:'₹5,000',XH1hPU9Gb:'₹10,000',GcwaGQMwh:'SAVE 50%',UUhiEiafC:'Advanced SEO, full handoff files, and priority support for serious solo launches.',NV9I1I2pe:'Everything in ₹3,000 plan',SYMVXDZGC:'Advanced SEO optimization',LlXS0zpck:'Final handoff files',X7MfLxhPT:'Priority support',zmpSCuUr2:'',PzoApR0Tb:'',vns0aqqLG:'',E7HxawWm7:'Clear milestones from start to finish',jHxua6oP2:'We keep you in the loop',OwXi0qeUJ:'Feedback built into the process',hibHiEn7j:'3-4 weeks',If9HxxDlc:'03',koiCG1MjA:base?.koiCG1MjA||indImg,G3TYkjomk:base?.G3TYkjomk||'https://digit.studio',jEMAfOIZS:!0},{id:'ind-4',uz_pVkHKO:'Enterprise',lBhajSmkj:'INDIVIDUAL SCALE',iHFN7DmS1:'For flagship solo digital products',Fdx1GwWEf:'₹10,000',XH1hPU9Gb:'₹15,000',GcwaGQMwh:'SAVE 33%',UUhiEiafC:'Large-scale CMS website, performance tuning, and enterprise-level handoff.',NV9I1I2pe:'Everything in ₹5,000 plan',SYMVXDZGC:'Large-scale website with CMS',LlXS0zpck:'Performance optimization & ongoing support',X7MfLxhPT:'Enterprise-level handoff',zmpSCuUr2:'',PzoApR0Tb:'',vns0aqqLG:'',E7HxawWm7:'Clear milestones from start to finish',jHxua6oP2:'We keep you in the loop',OwXi0qeUJ:'Feedback built into the process',hibHiEn7j:'4-6 weeks',If9HxxDlc:'04',koiCG1MjA:base?.koiCG1MjA||indImg,G3TYkjomk:base?.G3TYkjomk||'https://digit.studio',jEMAfOIZS:!0}]),mapCo=(arr,off)=>(arr||[]).map((it,idx)=>({...it,...(coOv[idx+off]||{})}));return pe(),/*#__PURE__*/ b(M,{id:u??i,children:`;

if (!mjs.includes(imStartTarget)) throw new Error('Could not find Im start target in mjs');
mjs = mjs.replace(imStartTarget, imHelperCode);

// 1c. Inject the 2 Category Selector Boxes between Navto9byr-container and kp7ZfNhU4 (Plan Opened)
const catInsertTarget =
  'width:`100%`})})}),/*#__PURE__*/ b(P.div,{className:`framer-13mb7ns`,"data-framer-name":`Plan Opened`,layoutDependency:E,layoutId:`kp7ZfNhU4`,children:';
const catInsertRepl =
  'width:`100%`})})}),/*#__PURE__*/ y(`div`,{className:`pricing-cat-bar`,"data-pricing-cat":`bar`,children:[/*#__PURE__*/ y(`button`,{type:`button`,className:`pricing-cat-box${pricingCat===`company`?` active`:``}`,onClick:()=>setPricingCat(`company`),children:[/*#__PURE__*/ b(`span`,{className:`pricing-cat-title`,children:`Company / Group`}),/*#__PURE__*/ b(`span`,{className:`pricing-cat-sub`,children:`For organizations, startups & teams`})]}),/*#__PURE__*/ y(`button`,{type:`button`,className:`pricing-cat-box${pricingCat===`individual`?` active`:``}`,onClick:()=>setPricingCat(`individual`),children:[/*#__PURE__*/ b(`span`,{className:`pricing-cat-title`,children:`Individual`}),/*#__PURE__*/ b(`span`,{className:`pricing-cat-sub`,children:`For solo creators, founders & personal projects`})]})]}),/*#__PURE__*/ b(P.div,{className:`framer-13mb7ns`,"data-framer-name":`Plan Opened`,layoutDependency:E,layoutId:`kp7ZfNhU4`,children:';

if (!mjs.includes(catInsertTarget)) throw new Error('Could not find catInsertTarget in mjs');
mjs = mjs.replace(catInsertTarget, catInsertRepl);

// 1d. Map Plan Opened (Om()) and Plans (Am()) items based on pricingCat
const planOpenedMapTarget =
  '/*#__PURE__*/ b(km,{query:Om(),children:(e,t,n)=>/*#__PURE__*/ b(_,{children:e?.map((';
const planOpenedMapRepl =
  '/*#__PURE__*/ b(km,{query:Om(),children:(e,t,n)=>/*#__PURE__*/ b(_,{children:(pricingCat===`individual`?[indList(e?.[0])[0]]:mapCo(e,0))?.map((';
if (!mjs.includes(planOpenedMapTarget)) throw new Error('Could not find planOpenedMapTarget in mjs');
mjs = mjs.replace(planOpenedMapTarget, planOpenedMapRepl);

const plansMapTarget =
  '/*#__PURE__*/ b(km,{query:Am(),children:(e,t,n)=>/*#__PURE__*/ b(_,{children:e?.map((';
const plansMapRepl =
  '/*#__PURE__*/ b(km,{query:Am(),children:(e,t,n)=>/*#__PURE__*/ b(_,{children:(pricingCat===`individual`?indList(e?.[0]).slice(1):mapCo(e,1))?.map((';
if (!mjs.includes(plansMapTarget)) throw new Error('Could not find plansMapTarget in mjs');
mjs = mjs.replace(plansMapTarget, plansMapRepl);

fs.writeFileSync(mjsPath, mjs, 'utf8');
console.log('Updated mjs cleanly.');

// ============================================================================
// 2. Update index.html (CSS + Selector Boxes + Company INR prices)
// ============================================================================
const htmlPath = path.join(ROOT, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const upgradeCss = `<style id="pricing-upgrade-css">
.framer-1457kwy,.framer-1457kwy p{text-decoration:line-through!important}
.pricing-cat-bar{display:flex;gap:16px;width:100%;margin-bottom:24px;flex-wrap:wrap}
.pricing-cat-box{flex:1 1 260px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:20px 24px;border-radius:12px;border:1px solid rgba(20,20,20,0.12);background-color:var(--token-cce4b2ae-e495-4d6d-8ebe-c843bc78f79b,rgb(242,242,242));color:var(--token-cabb2d02-d2cd-43ea-84ea-2ec586dfa793,rgb(20,20,20));cursor:pointer;text-align:left;transition:background-color .2s ease,border-color .2s ease,color .2s ease;font-family:"Figtree","Figtree Placeholder",sans-serif}
.pricing-cat-box:hover{border-color:var(--token-2a8eec97-5745-42d0-bdab-a4ca3f17caf4,rgb(255,96,65))}
.pricing-cat-box.active{background-color:var(--token-cabb2d02-d2cd-43ea-84ea-2ec586dfa793,rgb(20,20,20));border-color:var(--token-2a8eec97-5745-42d0-bdab-a4ca3f17caf4,rgb(255,96,65));color:var(--token-af1f330a-a0cb-49fa-a76c-7c6e37a0b1dc,rgb(255,255,255))}
.pricing-cat-title{font-size:18px;font-weight:600;letter-spacing:-0.02em;line-height:1.2}
.pricing-cat-box.active .pricing-cat-title{color:var(--token-2a8eec97-5745-42d0-bdab-a4ca3f17caf4,rgb(255,96,65))}
.pricing-cat-sub{font-family:"Fragment Mono","Fragment Mono Placeholder",monospace;font-size:12px;opacity:.75;line-height:1.4}
</style>`;

if (!html.includes('id="pricing-upgrade-css"')) {
  html = html.replace('</head>', `${upgradeCss}</head>`);
}

// Inject matching selector bar HTML in all 3 ssr-variants (Desktop, Tablet, Phone)
const ssrAnchor =
  '<div class="framer-1osdl6a-container" style="transform:translate(-50%, -50%)"><!--$--><div></div><!--/$--></div><div class="framer-13mb7ns" data-framer-name="Plan Opened">';
const ssrCatHtml =
  '<div class="framer-1osdl6a-container" style="transform:translate(-50%, -50%)"><!--$--><div></div><!--/$--></div>' +
  '<div class="pricing-cat-bar" data-pricing-cat="bar">' +
  '<button type="button" class="pricing-cat-box active"><span class="pricing-cat-title">Company / Group</span><span class="pricing-cat-sub">For organizations, startups &amp; teams</span></button>' +
  '<button type="button" class="pricing-cat-box"><span class="pricing-cat-title">Individual</span><span class="pricing-cat-sub">For solo creators, founders &amp; personal projects</span></button>' +
  '</div>' +
  '<div class="framer-13mb7ns" data-framer-name="Plan Opened">';

const anchorCount = html.split(ssrAnchor).length - 1;
if (anchorCount !== 3) throw new Error(`Expected 3 ssrAnchors in index.html, got ${anchorCount}`);
html = html.split(ssrAnchor).join(ssrCatHtml);

// Update the 3 Company/Group prices & SAVE badges in index.html
html = html.split('$2,800').join('₹25,000');
html = html.split('$3,500').join('₹40,000');
html = html.split('$6,500').join('₹40,000');
html = html.split('$8,000').join('₹70,000');
html = html.split('$12,000').join('₹60,000');
html = html.split('$15,000').join('₹1,00,000');

// Replace SAVE 20% in order (Core -> SAVE 38%, Studio -> SAVE 43%, Scale -> SAVE 40%) across 3 breakpoints (9 total)
let saveIdx = 0;
const saveBadges = ['SAVE 38%', 'SAVE 43%', 'SAVE 40%'];
html = html.replace(/SAVE 20%/g, () => saveBadges[saveIdx++ % 3]);
if (saveIdx !== 9) throw new Error(`Expected 9 SAVE 20% replacements, got ${saveIdx}`);

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('Updated index.html cleanly.');
