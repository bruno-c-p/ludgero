// Grava as 32 placas de carro do jogo numa foto só, para a versão em Blood: node pipeline/blood/chapas.mjs grava game/blood/chapas.webp.
// O desenho é o de placas(), em pipeline/gerador/js/frota/index.js: a função é lida de lá e roda numa página vazia.
import fs from 'fs'; import { createRequire } from 'module';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/usr/lib/node_modules/')('playwright'); }
const t = fs.readFileSync(new URL('../gerador/js/frota/index.js', import.meta.url), 'utf8'), i = t.indexOf('const PX = 4'), f = t.indexOf('// ---------- malhas');
if (i < 0 || f < 0) throw Error('placas(): o jogo mudou');
const js = t.slice(i, f).replace('export const', 'const').replace(/tex = new THREE[^]*?return solta\(tex\);/, 'return c;'); if (/THREE/.test(js)) throw Error('placas(): o jogo mudou');
const b = await pw.chromium.launch(), p = await b.newPage(), u = await p.evaluate(js => new Function(js + ';return placas().toDataURL("image/webp",.9)')(), js); await b.close();
fs.writeFileSync(new URL('../../game/blood/chapas.webp', import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log('chapas.webp');
