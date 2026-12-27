// O mapa grande (M) já pronto: ruas em traço, nomes, lugares, o tipo de cada metro do chão e a foto do terreno escurecida, em game/blood/mapa.bin.
// Lido do bruto, abrir o mapa passava 67 MB de chão, o world.json inteiro e uma foto de 2048 por 2048 pela memória do celular.
// Rode node pipeline/blood/mapa.mjs, e depois versao.mjs, quando world.json, surf.bin ou ground.jpg de game/data mudarem.
import fs from 'fs'; import zlib from 'zlib'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright'), D = new URL('../../game/data/', import.meta.url), le = f => fs.readFileSync(new URL(f, D)), aberto = b => b[0] === 31 && b[1] === 139 ? zlib.gunzipSync(b) : b;
const PRINCIPAL = /primary|secondary|tertiary/, LUGARES = [['Igreja Matriz São Ludgero', 13.6, -3.1], ['Pórtico', 2204, -928], ['Morro da Cruz', -1478, 5495.7]];
const meio = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; };
const d = JSON.parse(aberto(le('world.json'))), ruas = [[], [], [], []], nomes = new Map();
for (const [classe, , piso, , ponte, nome, p] of d.roads) {
  if (ponte && !PRINCIPAL.test(classe)) ruas[3].push(p); // embaixo da ponte o chão é rio: sem o traço, a rua sumia no meio do mapinha
  if (/service|unknown|footway|steps|path/.test(classe)) continue; const k = PRINCIPAL.test(classe) ? 2 : piso === 3 ? 0 : 1; ruas[k].push(p); if (!nome) continue;
  let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); const o = nomes.get(nome); if (o && o.l >= l) continue;
  let s = l / 2, i = 2; for (; i < p.length - 2; i += 2) { const q = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s < q) break; s -= q; }
  const x = p[i] - p[i - 2], z = p[i + 1] - p[i - 1], q = Math.hypot(x, z) || 1; let a = Math.atan2(z, x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; nomes.set(nome, { nome, l, a, x: p[i - 2] + x / q * s, z: p[i - 1] + z / q * s, k });
}
const lugares = [...LUGARES, ...d.parks.filter(p => p[0]).map(p => [p[0], ...meio(p[2])])]; for (const [n, re] of [['Rua Coberta', /Teresinha M/], ['Museu da Colonização', /Museu da Col/]]) { const o = d.bld.find(o => re.test(o[9])); if (o) lugares.push([n, ...o[3]]); }

// quadrado de 16 m de um tipo só vira um número de 0 a 8; os outros guardam dois metros em cada byte, e o número deles começa em 9
const S = 8192, c = aberto(le('surf.bin')), SZ = c.length / S, qual = new Uint16Array(512 * SZ / 16), q = []; if (SZ % 512) throw new Error('surf.bin mudou de tamanho');
for (let j = 0; j < SZ / 16; j++) for (let i = 0; i < 512; i++) {
  const t = c[j * 16 * S + i * 16], b = Buffer.alloc(128); let igual = t < 9; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = c[(j * 16 + y) * S + i * 16 + x]; if (v > 15) throw new Error('tipo de chão maior que 15'); if (v !== t) igual = false; b[y * 8 + (x >> 1)] |= v << (x & 1) * 4; }
  if (igual) qual[j * 512 + i] = t; else { qual[j * 512 + i] = 9 + q.length; q.push(b); }
}
if (q.length > 65526) throw new Error('quadrados demais');

// da foto só sobra um fundo quase preto: 5 bits por cor, contados a partir de 15, 20 e 28
const n = await chromium.launch(), g = await n.newPage(), foto = Uint16Array.from(await g.evaluate(async ([u, alto]) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 1024; c.height = alto; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 1024, alto); const d = g.getImageData(0, 0, 1024, alto).data, r = []; for (let k = 0; k < d.length; k += 4) r.push(Math.floor(d[k] * .07) | Math.floor(d[k + 1] * .1) << 5 | Math.floor(d[k + 2] * .08) << 10); return r; }, ['data:image/jpeg;base64,' + le('ground.jpg').toString('base64'), SZ / 8])); await n.close();

// cabeça: tamanho de tudo, da parte em texto e quantos quadrados; depois os quadrados, a foto e o texto
const texto = Buffer.from(JSON.stringify({ ruas, lugares, nomes: [...nomes.values()].sort((a, b) => b.l - a.l) })), cabeca = Uint32Array.of(0, texto.length, q.length, 0), partes = [cabeca, qual, Buffer.concat(q), foto].map(p => Buffer.from(p.buffer ?? p, p.byteOffset, p.byteLength)); partes.push(texto);
const tudo = Buffer.concat(partes); tudo.writeUInt32LE(tudo.length, 0); const z = zlib.gzipSync(tudo, { level: 9 }); fs.writeFileSync(new URL('../../game/blood/mapa.bin', import.meta.url), z); console.log('mapa.bin', z.length, 'aberto', tudo.length, 'quadrados', q.length);
