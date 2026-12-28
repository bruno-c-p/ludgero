// Tira de game/data/world.json e roads.bin só o que a versão em Blood usa: game/blood/mundo.json (rio, construções, ruas, quais são pista de avenida com canteiro e índice dos meios-fios) e
// game/blood/guias.bin (os meios-fios). O resto de roads.bin são as malhas da versão em JavaScript, que aqui vêm de detalhe.bin e do chão.
// E de game/arv/q/lista.json, game/blood/quadras.json: o lugar das quadras e das obras, as paredes e, nos bairros, as caixas de longe (blood/jogo/cidade.blood).
// O relevo chega ao jogo aos pedaços (pedacos.py), então o que é assentado nele de uma vez já leva a altura daqui: cada obra, os muros que seguem o terreno, os cantos das
// construções sem modelo e as cabeceiras das pontes.
// Rode quando um dos três ou o height.bin mudar, e depois o espreme.py e o versao.mjs. Uso: node pipeline/blood/mundo.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { aperta } from '../aperta.mjs'; import { canteiros } from './canteiro.mjs';
const JOGO = new URL('../../game/', import.meta.url), w = JSON.parse(readFileSync(new URL('data/world.json', JOGO))), r = gunzipSync(readFileSync(new URL('data/roads.bin', JOGO)));
const g = gunzipSync(readFileSync(new URL('data/height.bin', JOGO))), CX = 2049, nh = g.length / 2, CZ = nh / CX, H = new Uint16Array(nh);
for (let z = 0, k = 0; z < CZ; z++) for (let x = 0, q = 0; x < CX; x++, k++) { const e = g[k] | g[k + nh] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - CX] : 0) + q; }
/** Altura do terreno, com a triangulação de Mundo.altura. */
const altura = (x, z) => { const u = Math.min(CX - 1.001, Math.max(0, (x + 4296) / 4)), v = Math.min(CZ - 1.001, Math.max(0, (z + 3196) / 4)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * CX + i, [p, q, r, s] = [k, k + 1, k + CX, k + CX + 1].map(n => H[n] / 50); return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b); };
const mm = x => +x.toFixed(3);
/** O piso de uma obra: entre o canto mais baixo e o mais alto, sem afundar a frente. */
const piso = ([x, z], [bx, bz], D, alt = 0) => { const l = Math.hypot(bx - x, bz - z) + 1e-5, e = (bx - x) / l, s = (bz - z) / l, h = [[0, 0], [l, 0], [0, -D], [l, -D], [l / 2, 0]].map(([u, v]) => altura(x + e * u - s * v, z + s * u + e * v)), lo = Math.min(...h); return mm(Math.max(h[4] + .19, lo + (Math.max(...h) - lo) * .7 + .12) + alt); };
/** Os cantos de uma construção sem modelo, na ordem de avulsas.blood. */
const cantos = b => { const [x, z] = b[3], c = Math.cos(b[4]), s = Math.sin(b[4]), p = b[7] || !(b[8]?.length >= 8) ? [-1, -1, 1, -1, 1, 1, -1, 1].map((_, i, l) => i % 2 ? z + s * b[5] * l[i - 1] + c * b[6] * l[i] : x + c * b[5] * l[i] - s * b[6] * l[i + 1]) : b[8].flat(); const r = []; for (let i = 0; i + 1 < p.length; i += 2) r.push(mm(altura(p[i], p[i + 1]))); return r; };
let o = 0; const bl = [], curb = w.mesh.curb.map(([i, j, em, n]) => { const c = r.subarray(em, em + n * 8), l = [i, j, o, c.length / 8]; bl.push(c); o += c.length; return l; });
const tudo = Buffer.concat(bl); writeFileSync(new URL('blood/guias.bin', JOGO), aperta(tudo, [[0, tudo.length / 8, 4, 2]]));
writeFileSync(new URL('blood/mundo.json', JOGO), JSON.stringify({ river: w.river, bld: w.bld.map(b => [b[0], b[1], 0, ...b.slice(3, 9), cantos(b)]), roads: w.roads.map(r => { if (!r[4]) return r; const q = r.slice(), p = r[6].flat(); q[11] = [altura(p[0], p[1]), altura(p.at(-2), p.at(-1))].map(mm); return q.length > 12 ? (() => { throw Error('a rua já usa a posição 11'); })() : Array.from(q, v => v ?? null); }), cant: canteiros(w.roads), mesh: { curb } }));
const lista = JSON.parse(readFileSync(new URL('arv/q/lista.json', JOGO))).filter(q => q && typeof q === 'object' && !Array.isArray(q));
const quadras = lista.map(({ nome, c, r, bairro, tira, obras }) => ({ nome, c, r, y: mm(altura(...c)), ...bairro && { bairro: 1 }, ...tira && { tira }, obras: obras.map(({ a, b, D, cola, alt, solidos = [], fundo }) => {
  const o = { a, b }; if (cola) o.cola = 1; else o.y = piso(a, b, D, alt); // sem lugar na lista, o jogo lê zero
  // o muro que segue o terreno leva a altura de verdade; os outros contam do piso da obra
  if (solidos.length) o.solidos = solidos.map(v => { const q = v.slice(0, 6); if (cola && q.length > 5) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1e-5, e = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, x = (q[0] + q[1]) / 2, z = (q[2] + q[3]) / 2, y = altura(a[0] + e * x - s * z, a[1] + s * x + e * z); q[4] = mm(q[4] + y); q[5] = mm(q[5] + y); } return q; }); if (bairro && fundo?.length) o.fundo = fundo.map(v => v.slice(0, 7)); return o;
}) }));
writeFileSync(new URL('blood/quadras.json', JOGO), JSON.stringify(quadras)); console.log(quadras.length, 'quadras');
console.log(curb.length, 'blocos,', tudo.length, 'bytes de meio-fio');
