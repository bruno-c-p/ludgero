// Separa o chão da cidade em pedaços de 512 m: o jogo só baixa e só guarda na memória o que está por perto (Piso.traz, em blood/jogo/piso.blood).
// O que aparece de longe e o que só aparece de perto vão em pedaços diferentes. pele.bin fica com o índice, os mapas pequenos e o chão em que se pisa,
// este em fatias, para abrir uma de cada vez. pele.mjs chama partePele; sozinho, node pipeline/blood/pele_parte.mjs separa um pele.bin inteiro.
import fs from 'node:fs'; import path from 'node:path'; import { gzipSync, gunzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url';
const LADO = 512, FATIA = 2048;
// até onde cada material aparece passa de 450 m? (`ate`, em blood/jogo/pele.blood)
const LONGE = k => k < 8 || k === 10 || k === 11;
export function partePele(cab, corpo, SAI) {
  const celas = new Map(), pasta = path.join(SAI, 'piso'), em = ({ at, t }) => corpo.subarray(at, at + t); fs.rmSync(pasta, { recursive: true, force: true }); fs.mkdirSync(pasta);
  const blocos = cab.blocos.map(b => { const [x0, x1, , , z0, z1] = b.c, id = [Math.floor((x0 + x1) / 2 / LADO), Math.floor((z0 + z1) / 2 / LADO), +LONGE(b.k)].join(); let c = celas.get(id); if (!c) celas.set(id, c = { p: celas.size, l: [], t: 0 }); const r = { ...b, p: c.p, at: c.t }; c.l.push(em(b)); c.t += b.t; return r; });
  for (const c of celas.values()) fs.writeFileSync(path.join(pasta, c.p + '.bin'), Buffer.concat(c.l));
  const arq = [], mapas = {}; let at = 0; const poe = b => { arq.push(b); at += b.length; return { at: at - b.length, t: b.length }; };
  for (const [k, m] of Object.entries(cab.mapas)) { if (k !== 'chao') { mapas[k] = { ...m, ...poe(em(m)) }; continue; }
    // onde fica cada quadrado de 16 m (u32, em quatro planos) e os 512 bytes dele
    const b = gunzipSync(em(m)), ini = 8 + b.readUInt32LE(4), n = m.n, onde = Buffer.alloc(n * 4); if (b.toString('latin1', 0, 4) !== 'PLN1') throw Error('chão em outro formato');
    for (let q = 0, a = 0, k = ini; q < n; q++, k++) { a = a + (b[k] | b[k + n] << 8 | b[k + 2 * n] << 16 | b[k + 3 * n] << 24) >>> 0; onde.writeUInt32LE(a, q * 4); }
    mapas.chao = { n, l: [] }; for (let q = 0; q < n; q += FATIA) { const f = Math.min(n, q + FATIA); mapas.chao.l.push(poe(gzipSync(Buffer.concat([onde.subarray(q * 4, f * 4), b.subarray(ini + n * 4 + q * 512, ini + n * 4 + f * 512)]), { level: 9 }))); } }
  const j = Buffer.from(JSON.stringify({ ...cab, blocos, mapas, partes: celas.size })), H = Buffer.alloc(4); H.writeUInt32LE(j.length); fs.writeFileSync(path.join(SAI, 'pele.bin'), Buffer.concat([H, j, ...arq]));
  return { partes: celas.size, maior: Math.max(...[...celas.values()].map(c => c.t)), indice: j.length + at };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const SAI = fileURLToPath(new URL('../../game/blood/', import.meta.url)), d = fs.readFileSync(path.join(SAI, 'pele.bin')), n = d.readUInt32LE(0), cab = JSON.parse(d.subarray(4, 4 + n)); if (cab.partes) throw Error('já está separado'); console.log(partePele(cab, d.subarray(4 + n), SAI));
}
