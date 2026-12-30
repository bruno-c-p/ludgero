import fs from 'fs'; import { createRequire } from 'module';
const t = fs.readFileSync(new URL('../gerador/js/frota/street.js', import.meta.url), 'utf8'), i = t.indexOf('function silhueta()'), f = t.indexOf('const t = new THREE.CanvasTexture(c)', i); if (i < 0 || f < 0) throw Error('street.js changed: could not find the silhouette');
const playwright = createRequire('/usr/lib/node_modules/')('playwright'), browser = await playwright.chromium.launch(), page = await browser.newPage(), u = await page.evaluate(`(()=>{${t.slice(i, f)} return c.toDataURL('image/webp', 1); } return silhueta(); })()`); await browser.close();
fs.writeFileSync(new URL('../../game/blood/rua.webp', import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log(u.length, 'characters');
