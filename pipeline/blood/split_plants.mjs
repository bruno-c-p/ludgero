import fs from 'node:fs'; import path from 'node:path'; import { gunzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { pack, unpack } from '../pack.mjs';
const ROOT = fileURLToPath(new URL('../..', import.meta.url)), GAME = path.join(ROOT, 'game/blood'), SQUARE = 256, EDGE = 6, PLANT = 14, VERTEX = 28;
export const UNITS = 1e5, START = [41.2, -27.8];
export const constant = (file, name) => { const m = new RegExp(`const ${name}: \\w+ = (-?[\\d.]+)`).exec(fs.readFileSync(path.join(ROOT, 'blood/jogo', file), 'utf8')); if (!m) throw Error(`${name} is not in ${file}`); return +m[1]; };

export function startupChunks() {
  const reach = constant('jogo.blood', 'STARTUP_GROUND'), side = constant('mundo.blood', 'LADO_CHUNK'), wide = constant('mundo.blood', 'CX'), [x0, z0] = ['X0', 'TOWN_Z0'].map(n => constant('mundo.blood', n)), [x, z] = START, chunks = new Set();
  for (let j = Math.floor((z - reach - z0) / side); j <= Math.floor((z + reach - z0) / side); j++) for (let i = Math.floor((x - reach - x0) / side); i <= Math.floor((x + reach - x0) / side); i++) chunks.add(j * wide + i);
  const covers = ([i, j]) => { for (const x of [i * SQUARE - EDGE, (i + 1) * SQUARE + EDGE]) for (const z of [j * SQUARE - EDGE, (j + 1) * SQUARE + EDGE]) if (!chunks.has(Math.floor((z - z0) / side) * wide + Math.floor((x - x0) / side))) return false; return true; };
  return { chunks, covers };
}

export function readPlants(near, far) {
  const n = near.readUInt32LE(0), head = JSON.parse(near.subarray(4, 4 + n)), body = unpack(gunzipSync(near.subarray(4 + n))), meshEnd = head.nv * VERTEX + head.ni * 4, mesh = Buffer.from(body.subarray(0, meshEnd)), squares = [];
  if (head.un) for (let v = 0; v < head.nv; v++) for (let c = 0; c < 3; c++) { const o = v * VERTEX + c * 4; mesh.writeFloatLE(mesh.readInt32LE(o) / head.un, o); }
  const take = (list, d) => { let at = 0; for (const [i, j, count] of list) { squares.push({ i, j, plants: d.subarray(at, at + count * PLANT) }); at += count * PLANT; } if (at !== d.length) throw Error('plants left over'); };
  take(head.quadros, body.subarray(meshEnd)); const kept = squares.length;
  if (far) { const d = unpack(gunzipSync(far)), m = d.readUInt32LE(0); take(JSON.parse(d.subarray(4, 4 + m)).quadros, d.subarray(4 + m)); }
  return { head, mesh, squares, kept };
}

export function splitPlants({ head, mesh, squares }) {
  const { covers } = startupChunks(), { nv, ni } = head, meshEnd = nv * VERTEX + ni * 4, whole = Buffer.from(mesh), list = l => l.map(s => [s.i, s.j, s.plants.length / PLANT]), count = l => l.reduce((a, s) => a + s.plants.length / PLANT, 0);
  for (let v = 0; v < nv; v++) for (let c = 0; c < 3; c++) { const o = v * VERTEX + c * 4, x = mesh.readFloatLE(o), k = Math.round(x * UNITS); if (!Object.is(Math.fround(k / UNITS), x) && x !== 0) throw Error(`position ${x} does not fit in 1/${UNITS} m`); whole.writeInt32LE(k, o); }
  const away = s => Math.hypot(Math.max(s.i * SQUARE - START[0], START[0] - (s.i + 1) * SQUARE, 0), Math.max(s.j * SQUARE - START[1], START[1] - (s.j + 1) * SQUARE, 0));
  const near = squares.filter(s => covers([s.i, s.j])), far = squares.filter(s => !covers([s.i, s.j])).sort((a, b) => away(a) - away(b));
  const { quadros, plantas, un, ...rest } = head, prefix = j => { const t = Buffer.from(JSON.stringify(j)), h = Buffer.alloc(4); h.writeUInt32LE(t.length); return Buffer.concat([h, t]); };
  const farHead = prefix({ quadros: list(far) });
  return {
    near: Buffer.concat([prefix({ ...rest, un: UNITS, quadros: list(near), plantas: count(near) }), pack(Buffer.concat([whole, ...near.map(s => s.plants)]), [[0, nv, 7, 4], [nv * VERTEX, ni / 3, 3, 4], [meshEnd, count(near), 7, 2]])]),
    far: pack(Buffer.concat([farHead, ...far.map(s => s.plants)]), [[farHead.length, count(far), 7, 2]]),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = ['mato.bin', 'far_plants.bin'].map(f => path.join(GAME, f)), input = fs.readFileSync(names[0]), split = !!JSON.parse(input.subarray(4, 4 + input.readUInt32LE(0))).un, before = readPlants(input, split && fs.readFileSync(names[1])), { near, far } = splitPlants(before);
  fs.writeFileSync(names[0], near); fs.writeFileSync(names[1], far); console.log('mato.bin', input.length, '>', near.length, 'bytes, far_plants.bin', far.length, 'bytes,', before.squares.length, 'squares');
}
