import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { pack, unpack } from '../aperta.mjs';
export const FOLDER = new URL('../../game/data/frota/', import.meta.url);
export const LIMITS = { car: { all: 306, mid: 33, far: 4.5, street: .75, total: 2.4 }, motorbike: { all: 112, mid: 21, far: 3, street: .35, total: .8 } };
export const isStreetPart = name => !name.endsWith('0') && !['roda0t', 'pezinho'].includes(name);
const E = Math.fround(1 / 32767), toInt8 = v => Math.trunc(Math.fround(Math.fround(v * E) * 127)), toInt16 = v => Math.sign(v) * Math.min(32767, Math.ceil(Math.abs(v) * 32767 / 127) + 1);
export function readVehicle(file) {
  let b = gunzipSync(readFileSync(new URL(file, FOLDER))); if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), { leve: light, ...J } = JSON.parse(b.subarray(4, 4 + n)); let body = b.subarray(4 + n); if (!light) return { J, body };
  const bl = []; let o = 0; J.pecas = J.pecas.map(q => {
    const r = { ...q }, w = q.n < 65536 ? 2 : 4, normals = Buffer.alloc(q.n * 8), indices = Buffer.alloc(q.ni * w); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) normals.writeInt16LE(toInt16(body.readInt8(q.q + i * 3 + k)), i * 8 + k * 2);
    for (let i = 0, a = 0, t = 0; i < q.ni; i++) { const s = body.readUIntLE(q.i + i * w, w), x = t - (s - a + 2 ** (8 * w)) % 2 ** (8 * w); a = s; if (x >= t) t = x + 1; indices.writeUIntLE(x, i * w, w); }
    [body.subarray(q.p, q.p + q.n * 8), normals, body.subarray(q.c, q.c + q.n * 4), body.subarray(q.a, q.a + q.n * 4), indices].forEach((c, k) => { r['pqcai'[k]] = o; bl.push(c, Buffer.alloc(-c.length & 3)); o += c.length + 3 & ~3; }); return r;
  }); return { J, body: Buffer.concat(bl) };
}
function lightColumns(q, body) {
  const w = q.n < 65536 ? 2 : 4, normals = Buffer.alloc(q.n * 3), indices = Buffer.alloc(q.ni * w);
  for (let i = 0; i < q.n; i++) { const v = [0, 2, 4].map(k => body.readInt16LE(q.q + i * 8 + k)); if (v.reduce((s, x) => s + Math.abs(x * E), 0) >= .0916) v.forEach((x, k) => normals.writeInt8(toInt8(x), i * 3 + k)); }
  for (let i = 0, a = 0, t = 0; i < q.ni; i++) { const x = body.readUIntLE(q.i + i * w, w); a = (a + t - x + 2 ** (8 * w)) % 2 ** (8 * w); if (x >= t) t = x + 1; indices.writeUIntLE(a, i * w, w); }
  return [body.subarray(q.p, q.p + q.n * 8), normals, body.subarray(q.c, q.c + q.n * 4), body.subarray(q.a, q.a + q.n * 4), indices];
}
function saveFile(J, body, pieces, file) {
  const bl = []; let o = 0; const h = pieces.map(q => { const r = { ...q }; lightColumns(q, body).forEach((c, k) => { r['pqcai'[k]] = o; bl.push(c, Buffer.alloc(-c.length & 3)); o += c.length + 3 & ~3; }); return r; });
  const j = Buffer.from(JSON.stringify({ ...J, leve: 1, pecas: h })), f = Buffer.alloc((4 - j.length % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); const z = pack(Buffer.concat([t, j, f, ...bl])); writeFileSync(new URL(file, FOLDER), z); return z.length;
}
export const rewrite = (file, { J, body }) => saveFile(J, body, J.pecas, file);
export function writeVehicle(name, J, body) {
  const { vivo: live, ...R } = J, a = saveFile(R, body, J.pecas.filter(q => isStreetPart(q.nome)), name + '.bin'), b = saveFile(J, body, J.pecas.filter(q => !isStreetPart(q.nome)), name + '.perto.bin'); console.log(name, (a / 1e6).toFixed(2), 'MB for the street and', (b / 1e6).toFixed(2), 'MB for close up');
}
export function weigh(name) {
  const allPieces = [name + '.bin', name + '.perto.bin'].flatMap(f => readVehicle(f).J.pecas), k = allPieces.some(q => q.nome === 'garfo0') ? 'motorbike' : 'car', L = LIMITS[k], triangles = r => allPieces.filter(q => r.test(q.nome)).reduce((s, q) => s + q.ni / 3e3, 0), megabytes = f => readFileSync(new URL(name + f, FOLDER)).length / 1e6;
  const v = { all: triangles(/./), mid: triangles(/^(inteiro|vidro)1$/), far: triangles(/2$/), street: megabytes('.bin'), total: megabytes('.bin') + megabytes('.perto.bin') }; return [Object.keys(L).filter(i => v[i] > L[i]).map(i => `${i} ${v[i].toFixed(2)}, the limit is ${L[i]}`), v];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const f of process.argv.slice(2)) {
  const name = f.split('/').pop().replace(/\.bin$/, ''), { J, body } = readVehicle(name + '.bin'); if (name.endsWith('.perto') || !J.pecas.some(q => q.nome === 'corpo0')) { console.log(name, (rewrite(name + '.bin', { J, body }) / 1e6).toFixed(3), 'MB'); continue; } writeVehicle(name, J, body);
}
