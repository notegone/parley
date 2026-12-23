// Builds docs/ (GitHub Pages) and android/assets/ from src/. Run: npm run build
import { build } from 'esbuild';
import fs from 'fs';
import crypto from 'crypto';
const VERSION = JSON.parse(fs.readFileSync('package.json')).version;
const font = (fam, file, w, st = 'normal') => `@font-face{font-family:"${fam}";font-weight:${w};font-style:${st};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/' + file).toString('base64')}) format("woff2")}`;
const AS = 'alegreya-sans/files/alegreya-sans-latin-', G = 'grenze/files/grenze-latin-';
const fonts = [font('Alegreya Sans', AS + '400-normal.woff2', 400), font('Alegreya Sans', AS + '400-italic.woff2', 400, 'italic'), font('Alegreya Sans', AS + '500-normal.woff2', 500), font('Alegreya Sans', AS + '700-normal.woff2', 700), font('Grenze', G + '500-normal.woff2', 500), font('Grenze', G + '600-normal.woff2', 600), font('Grenze', G + '700-normal.woff2', 700)].join('\n');
const css = fonts + fs.readFileSync('src/style.css', 'utf8');
async function page(web) {
  const r = await build({ entryPoints: ['src/app.jsx'], bundle: true, minify: true, write: false, target: 'chrome80', jsxFactory: 'h', jsxFragment: 'Fragment', define: { WEB: String(web), VERSION: JSON.stringify(VERSION) }, charset: 'utf8' });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  let t = fs.readFileSync('src/index.html', 'utf8');
  if (!web) t = t.replace(/<!--WEB-->.*<!--\/WEB-->\n/, '');
  return t.replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
}
const w = await page(true), a = await page(false);
fs.mkdirSync('docs', { recursive: true }); fs.mkdirSync('android/assets', { recursive: true });
fs.writeFileSync('docs/index.html', w); fs.writeFileSync('android/assets/index.html', a);
fs.writeFileSync('docs/.nojekyll', '');
fs.writeFileSync('docs/manifest.webmanifest', JSON.stringify({ name: 'Parley', short_name: 'Parley', description: 'Practise hearing out your inner parts.', start_url: './', scope: './', display: 'standalone', background_color: '#DCE6E8', theme_color: '#DCE6E8', icons: [192, 512].map((s) => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any' })).concat({ src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }) }));
const hash = crypto.createHash('sha1').update(w).digest('hex').slice(0, 10);
fs.writeFileSync('docs/sw.js', `const C='parley-${hash}',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('parley-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
if(q.mode==='navigate'){e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('./',k))}return r}).catch(()=>caches.open(C).then(c=>c.match('./'))));return}
e.respondWith(caches.open(C).then(c=>c.match(q)).then(r=>r||fetch(q)))});
`);
console.log('built', VERSION, Math.round(w.length / 1024) + ' KB');
