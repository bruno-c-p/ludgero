import fs from 'node:fs'; import path from 'node:path'; import { gzipSync, gunzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url';
const CELL = 512, SLICE = 2048;
const isFar = k => k < 8 || k === 10 || k === 11;
export function splitSkin(header, body, OUT_DIR) {
  const cells = new Map(), folder = path.join(OUT_DIR, 'piso'), bytesOf = ({ at, t }) => body.subarray(at, at + t); fs.rmSync(folder, { recursive: true, force: true }); fs.mkdirSync(folder);
  const blocks = header.blocos.map(b => { const [x0, x1, , , z0, z1] = b.c, id = [Math.floor((x0 + x1) / 2 / CELL), Math.floor((z0 + z1) / 2 / CELL), +isFar(b.k)].join(); let c = cells.get(id); if (!c) cells.set(id, c = { p: cells.size, l: [], t: 0 }); const r = { ...b, p: c.p, at: c.t }; c.l.push(bytesOf(b)); c.t += b.t; return r; });
  for (const c of cells.values()) fs.writeFileSync(path.join(folder, c.p + '.bin'), Buffer.concat(c.l));
  const chunks = [], maps = {}; let at = 0; const append = b => { chunks.push(b); at += b.length; return { at: at - b.length, t: b.length }; };
  for (const [k, m] of Object.entries(header.mapas)) { if (k !== 'chao') { maps[k] = { ...m, ...append(bytesOf(m)) }; continue; }
    const b = gunzipSync(bytesOf(m)), start = 8 + b.readUInt32LE(4), n = m.n, where = Buffer.alloc(n * 4); if (b.toString('latin1', 0, 4) !== 'PLN1') throw Error('ground in another format');
    for (let q = 0, a = 0, k = start; q < n; q++, k++) { a = a + (b[k] | b[k + n] << 8 | b[k + 2 * n] << 16 | b[k + 3 * n] << 24) >>> 0; where.writeUInt32LE(a, q * 4); }
    maps.chao = { n, l: [] }; for (let q = 0; q < n; q += SLICE) { const f = Math.min(n, q + SLICE); maps.chao.l.push(append(gzipSync(Buffer.concat([where.subarray(q * 4, f * 4), b.subarray(start + n * 4 + q * 512, start + n * 4 + f * 512)]), { level: 9 }))); } }
  const j = Buffer.from(JSON.stringify({ ...header, blocos: blocks, mapas: maps, partes: cells.size })), H = Buffer.alloc(4); H.writeUInt32LE(j.length); fs.writeFileSync(path.join(OUT_DIR, 'pele.bin'), Buffer.concat([H, j, ...chunks]));
  return { parts: cells.size, largest: Math.max(...[...cells.values()].map(c => c.t)), index: j.length + at };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const OUT_DIR = fileURLToPath(new URL('../../game/blood/', import.meta.url)), d = fs.readFileSync(path.join(OUT_DIR, 'pele.bin')), n = d.readUInt32LE(0), header = JSON.parse(d.subarray(4, 4 + n)); if (header.partes) throw Error('already split'); console.log(splitSkin(header, d.subarray(4 + n), OUT_DIR));
}
