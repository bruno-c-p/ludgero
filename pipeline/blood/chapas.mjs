import fs from 'fs'; import { createRequire } from 'module';
let playwright; try { playwright = createRequire(import.meta.url)('playwright'); } catch { playwright = createRequire('/usr/lib/node_modules/')('playwright'); }
const t = fs.readFileSync(new URL('../gerador/js/frota/index.js', import.meta.url), 'utf8'), i = t.indexOf('const PX = 4'), f = t.indexOf("const PERTO = '.perto'");
if (i < 0 || f < 0) throw Error('placas(): the game changed');
const js = t.slice(i, f).replace('export const', 'const').replace(/tex = new THREE[^]*?return solta\(tex\);/, 'return c;'); if (/THREE/.test(js)) throw Error('placas(): the game changed');
const b = await playwright.chromium.launch(), p = await b.newPage(), u = await p.evaluate(js => new Function(js + ';return placas().toDataURL("image/webp",.9)')(), js); await b.close();
fs.writeFileSync(new URL('../../game/blood/chapas.webp', import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log('chapas.webp');
