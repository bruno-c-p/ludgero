// Desenha a rua de mentira que a lataria reflete (silhueta() de pipeline/gerador/js/frota/rua.js) e guarda em game/blood/rua.webp: node pipeline/blood/rua.mjs
import fs from 'fs'; import { createRequire } from 'module';
const t = fs.readFileSync(new URL('../gerador/js/frota/rua.js', import.meta.url), 'utf8'), i = t.indexOf('function silhueta()'), f = t.indexOf('const t = new THREE.CanvasTexture(c)', i); if (i < 0 || f < 0) throw Error('rua.js mudou: não achei a silhueta');
const pw = createRequire('/usr/lib/node_modules/')('playwright'), nav = await pw.chromium.launch(), pg = await nav.newPage(), u = await pg.evaluate(`(()=>{${t.slice(i, f)} return c.toDataURL('image/webp', 1); } return silhueta(); })()`); await nav.close();
fs.writeFileSync(new URL('../../game/blood/rua.webp', import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log(u.length, 'letras');
