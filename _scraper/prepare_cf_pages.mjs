import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const NEW_SHIM = `<script id="framercms-range-shim">(function(){if(location.pathname.length>1&&location.pathname.endsWith("/")){try{history.replaceState(null,"",location.pathname.slice(0,-1)+location.search+location.hash)}catch(e){}}var o=window.fetch,cache={};if(!o)return;window.fetch=function(i,n){var u=typeof i==="string"?i:(i&&(i.url||i.href))||String(i||"");if(u.indexOf(".framercms")!==-1&&u.indexOf("range=")!==-1){var a=new URL(u,location.origin),r=a.searchParams.get("range");if(r){a.searchParams.delete("range");var key=a.toString();var pBuf=cache[key]||(cache[key]=o.call(this,key,n).then(function(res){if(!res.ok)throw new Error("CMS fetch "+res.status);return res.arrayBuffer()}));return pBuf.then(function(buf){var b=new Uint8Array(buf),s=r.split(",").map(function(g){var p=g.split("-"),x=parseInt(p[0],10)||0,y=p[1]!==undefined?parseInt(p[1],10)+1:b.length;return b.subarray(x,Math.min(y,b.length))}),t=s.reduce(function(k,v){return k+v.length},0),out=new Uint8Array(t),off=0;for(var j=0;j<s.length;j++){out.set(s[j],off);off+=s[j].length}return new Response(out,{status:200,headers:{"Content-Type":"application/octet-stream"}})})}}return o.apply(this,arguments)}})();</script>`;

const DARK_CSS = `<style id="dark-fallback-css">html,body{background-color:#0A0A0A;color:#FFFFFF}</style>`;

let updated = 0;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['assets', '_scraper', 'node_modules', '.git', '_cf_dist'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) {
      let h = fs.readFileSync(p, 'utf8');

      // 1. Upgrade framercms-range-shim
      h = h.replace(/<script id="framercms-range-shim">[\s\S]*?<\/script>/, NEW_SHIM);

      // 2. Inject dark-fallback-css right after <head> (or replace existing)
      if (h.includes('id="dark-fallback-css"')) {
        h = h.replace(/<style id="dark-fallback-css">[\s\S]*?<\/style>/, DARK_CSS);
      } else {
        h = h.replace('<head>', `<head>${DARK_CSS}`);
      }

      // 3. Rewrite any remaining href="../..." -> href="/..."
      h = h.replace(/href="\.\.\/([^"]*)"/g, (_, rest) => `href="/${rest}"`);

      fs.writeFileSync(p, h, 'utf8');
      updated++;
      console.log('Updated:', path.relative(ROOT, p));
    }
  }
}

walk(ROOT);

// Copy root index.html -> 404.html for Cloudflare Pages fallback
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(ROOT, '404.html'));
console.log(`Updated ${updated} HTML files and wrote 404.html`);
