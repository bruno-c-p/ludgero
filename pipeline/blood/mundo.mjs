// Tira de game/data/world.json e roads.bin só o que a versão em Blood usa: game/blood/mundo.json (rio, construções, ruas e índice dos meios-fios) e
// game/blood/guias.bin (os meios-fios). O resto de roads.bin são as malhas da versão em JavaScript, que aqui vêm de detalhe.bin e do chão.
// E de game/arv/q/lista.json, game/blood/quadras.json: o lugar das quadras e das obras, as paredes e, nos bairros, as caixas de longe (blood/jogo/cidade.blood).
// Rode quando um dos três mudar, e depois o espreme.py e o versao.mjs. Uso: node pipeline/blood/mundo.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { aperta } from '../aperta.mjs';
const JOGO = new URL('../../game/', import.meta.url), w = JSON.parse(readFileSync(new URL('data/world.json', JOGO))), r = gunzipSync(readFileSync(new URL('data/roads.bin', JOGO)));
let o = 0; const bl = [], curb = w.mesh.curb.map(([i, j, em, n]) => { const c = r.subarray(em, em + n * 8), l = [i, j, o, c.length / 8]; bl.push(c); o += c.length; return l; });
const tudo = Buffer.concat(bl); writeFileSync(new URL('blood/guias.bin', JOGO), aperta(tudo, [[0, tudo.length / 8, 4, 2]]));
writeFileSync(new URL('blood/mundo.json', JOGO), JSON.stringify({ river: w.river, bld: w.bld.map(b => [b[0], b[1], 0, ...b.slice(3, 9)]), roads: w.roads, mesh: { curb } }));
const lista = JSON.parse(readFileSync(new URL('arv/q/lista.json', JOGO))).filter(q => q && typeof q === 'object' && !Array.isArray(q));
const quadras = lista.map(({ nome, c, r, bairro, tira, obras }) => ({ nome, c, r, ...bairro && { bairro: 1 }, ...tira && { tira }, obras: obras.map(({ a, b, D, cola, alt, solidos = [], fundo }) => {
  const o = { a, b }; if (cola) o.cola = 1; else { o.D = +D.toFixed(4); if (alt) o.alt = alt; } // sem lugar na lista, o jogo lê zero
  if (solidos.length) o.solidos = solidos.map(v => v.slice(0, 6)); if (bairro && fundo?.length) o.fundo = fundo.map(v => v.slice(0, 7)); return o;
}) }));
writeFileSync(new URL('blood/quadras.json', JOGO), JSON.stringify(quadras)); console.log(quadras.length, 'quadras');
console.log(curb.length, 'blocos,', tudo.length, 'bytes de meio-fio');
