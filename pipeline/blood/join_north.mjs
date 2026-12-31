import fs from 'node:fs'; import path from 'node:path'; import { gunzipSync, gzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { pack, unpack } from '../pack.mjs'; import { packFloor, WINDOW } from './pack_floor.mjs'; import { readPlants, splitPlants } from './split_plants.mjs';
const [TOWN, RECORDED, OUTPUT] = process.argv.slice(2), blood = p => path.join(p, 'game/blood'), raw = p => path.join(p, 'pipeline/raw');
const world = JSON.parse(fs.readFileSync(path.join(OUTPUT, 'game/data/world.json'))), SHIFT = world.north.z - world.Z0, SEAM = 256, CELL = 128, BORDER = Math.floor((world.north.z + SEAM) / CELL) * CELL, SIDEWALK = 5, PART = 200000, AREA = 768;
const read = f => { const d = fs.readFileSync(f), n = d.readUInt32LE(0), t = d.subarray(4, 4 + n); return [JSON.parse(t[0] === 31 ? gunzipSync(t) : t), d.subarray(4 + n)]; };
const deflate = l => { const size = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, r = execFileSync('python3', ['-I', '-c', 'import sys, struct, gzip, deflate\nd = sys.stdin.buffer.read(); at = 0\nwhile at < len(d):\n    n, = struct.unpack_from("<I", d, at); b = d[at + 4:at + 4 + n]; at += 4 + n; plain = gzip.decompress(b) if b[:2] == b"\\x1f\\x8b" else b; z = deflate.gzip_compress(plain, 12); z = b if b is not plain and len(b) <= len(z) else z; sys.stdout.buffer.write(struct.pack("<I", len(z)) + z)'], { input: Buffer.concat(l.flatMap(b => [size(b.length), b])), maxBuffer: 1 << 28 }), out = []; for (let at = 0; at < r.length;) { const n = r.readUInt32LE(at); out.push(r.subarray(at + 4, at + 4 + n)); at += 4 + n; } return out; };
const write = (f, j, body) => { const [c] = deflate([Buffer.from(JSON.stringify(j))]), h = Buffer.alloc(4); h.writeUInt32LE(c.length); fs.writeFileSync(f, Buffer.concat([h, c, body])); };
const isNorth = q => (q.c[4] + q.c[5]) / 2 < BORDER;

function unpackFloor(z, nv, ni, widths) {
  const b = gunzipSync(z), I = new Uint32Array(ni), v = new Uint32Array(nv * 7), from = new Int32Array(nv * 3); let top = 0, at = ni * 4;
  for (let k = 0; k < ni; k++) { const back = (b[k] | b[k + ni] << 8 | b[k + ni * 2] << 16 | b[k + ni * 3] << 24) >>> 0; I[k] = top - back; if (!back) top++; }
  for (let k = 0, next = 0; k < ni; k++) {
    const a = I[k]; if (a !== next) continue; next++; if (!a) continue;
    const t = Math.floor(k / 3), p = I[t * 3 + (k + 1) % 3], q = I[t * 3 + (k + 2) % 3]; let l = Array(3).fill(p < a ? p : q < a ? q : a - 1);
    if (p < a && q < a) for (let u = t - 1; u >= 0 && u >= t - WINDOW; u--) { const T = [I[u * 3], I[u * 3 + 1], I[u * 3 + 2]], o = T.findIndex(x => x !== p && x !== q); if (o >= 0 && T.includes(p) && T.includes(q)) { l = [p, q, T[o]]; break; } }
    from.set(l, a * 3);
  }
  for (let c = 0; c < 7; c++) { const w = widths[c]; if (!w) continue; const bits = w * 8, mask = w === 4 ? 0xffffffff : 2 ** bits - 1;
    for (let s = 0; s < 32; s += bits) { for (let k = 0; k < nv; k++) { let e = 0; for (let n = 0; n < w; n++) e = (e | b[at + k + n * nv] << n * 8) >>> 0; e = e >>> 1 ^ -(e & 1); if (k) e += (v[from[k * 3] * 7 + c] >>> s) + (v[from[k * 3 + 1] * 7 + c] >>> s) - (v[from[k * 3 + 2] * 7 + c] >>> s); v[k * 7 + c] = (v[k * 7 + c] | (e & mask) << s) >>> 0; } at += w * nv; } }
  return [v, I];
}

function compact(town, kept) {
  const folder = path.join(blood(OUTPUT), 'piso'), name = p => path.join(folder, p + '.bin'), touched = new Set(town.blocos.filter(isNorth).map(q => q.p)); let count = town.partes;
  fs.rmSync(folder, { recursive: true, force: true }); fs.cpSync(path.join(blood(TOWN), 'piso'), folder, { recursive: true });
  for (const p of touched) { const old = fs.readFileSync(path.join(blood(TOWN), 'piso', p + '.bin')), l = []; let at = 0; for (const q of kept.filter(q => q.p === p).sort((a, b) => a.at - b.at)) { l.push(old.subarray(q.at, q.at + q.t)); q.at = at; at += q.t; } fs.writeFileSync(name(p), Buffer.concat(l)); }
  for (const p of [...touched].sort((a, b) => b - a)) { if (kept.some(q => q.p === p)) continue; count--; if (p !== count) { fs.renameSync(name(count), name(p)); for (const q of kept) if (q.p === count) q.p = p; } else fs.rmSync(name(p)); }
  return count;
}

function pavement() {
  const [town, townBody] = read(path.join(blood(TOWN), 'pele.bin')), [now, nowBody] = read(path.join(blood(RECORDED), 'pele.bin')), files = [], file = p => files[p] ||= fs.readFileSync(path.join(blood(RECORDED), 'piso', p + '.bin'));
  if (JSON.stringify(town.larg) !== JSON.stringify(now.larg)) throw Error('the ground format changed'); const take = (b, m) => { const d = gunzipSync(b.subarray(m.at, m.at + m.t)); return d.toString('latin1', 0, 4) === 'PLN1' ? unpack(d) : d; };
  for (const k of ['trinca', 'praca', 'lombada', 'letra']) { const a = take(townBody, town.mapas[k]), b = take(nowBody, now.mapas[k]); let sum = 0; for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]); if (a.length !== b.length || sum / a.length > 16) throw Error(`the image ${k} is not the one of the town`); console.log(k, 'differs from the town by', (sum / a.length).toFixed(2), 'of 255'); }
  const { room = 0, ...owner } = town.mapas.dono, owners = take(nowBody, now.mapas.dono), moved = new Map(), rows = []; let texels = 0;
  const blocks = now.blocos.filter(isNorth).map(q => {
    let z = file(q.p).subarray(q.at, q.at + q.t); const { p, at, t, ...rest } = q;
    if (q.k === SIDEWALK) {
      const widths = now.larg.slice(q.k * 7, q.k * 7 + 7), [v, I] = unpackFloor(z, q.nv, q.ni, widths); if (!packFloor(v, I, widths).equals(z)) throw Error('unpackFloor does not undo packFloor');
      for (let i = 0; i < q.nv; i++) { const base = v[i * 7 + 5], count = (v[i * 7 + 6] >> 16) + 32768, id = base + ',' + count; if (!moved.has(id)) { moved.set(id, texels); rows.push(owners.subarray(base * 4, (base + count) * 4)); texels += count; } v[i * 7 + 5] = owner.w * owner.h + moved.get(id); }
      z = packFloor(v, I, widths);
    }
    return { ...rest, z };
  });
  deflate(blocks.map(q => q.z)).forEach((z, i) => { blocks[i].z = z; });
  const area = q => [Math.floor((q.c[0] + q.c[1]) / 2 / AREA), Math.floor((q.c[4] + q.c[5]) / 2 / AREA)].join(), parts = [], folder = path.join(blood(OUTPUT), 'north/pavement'); let last = null, size = 0;
  blocks.sort((a, b) => area(a) < area(b) ? -1 : area(a) > area(b) ? 1 : 0); for (const q of blocks) { if (area(q) !== last || size + q.z.length > PART) { parts.push([]); last = area(q); size = 0; } q.p = parts.length - 1; q.at = size; q.t = q.z.length; size += q.t; parts.at(-1).push(q.z); }
  fs.rmSync(folder, { recursive: true, force: true }); fs.mkdirSync(folder, { recursive: true }); parts.forEach((l, k) => fs.writeFileSync(path.join(folder, k + '.bin'), Buffer.concat(l)));
  const h = Math.ceil(texels / owner.w), map = Buffer.alloc(owner.w * h * 4); Buffer.concat(rows).copy(map); const [dono] = deflate([pack(map, [[0, owner.w * h, 4, 1]])]);
  const seen = []; for (let i = 0; i < town.postes.length; i += 6) seen.push([town.postes[i], town.postes[i + 2]]);
  const poles = []; for (let i = 0; i < now.postes.length; i += 6) { const [x, , z] = now.postes.slice(i, i + 3); if (z < BORDER && !seen.some(p => Math.hypot(p[0] - x, p[1] - z) < 1)) poles.push(...now.postes.slice(i, i + 6)); }
  write(path.join(blood(OUTPUT), 'north/pavement.bin'), { blocos: blocks.map(({ z, ...q }) => q), postes: poles, partes: parts.length, mapas: { dono: { w: owner.w, h, c: 4, at: 0, t: dono.length } } }, dono);
  const kept = town.blocos.filter(q => !isNorth(q)), count = compact(town, kept); write(path.join(blood(OUTPUT), 'pele.bin'), { ...town, partes: count, blocos: kept, mapas: { ...town.mapas, dono: { ...owner, room: h } } }, townBody);
  console.log('pavement:', blocks.length, 'blocks in', parts.length, 'parts,', parts.flat().reduce((a, b) => a + b.length, 0), 'bytes;', town.blocos.length - kept.length, 'blocks left the town;', poles.length / 6, 'poles;', h, 'rows of owners');
}

function ground() {
  const row = 512, seamRow = (SHIFT + SEAM) / 16, where = [], types = [];
  for (const [p, down, keep] of [[RECORDED, 0, r => r < seamRow], [TOWN, SHIFT / 16, r => r >= seamRow]]) { const d = gunzipSync(fs.readFileSync(path.join(raw(p), 'ground.bin.gz'))), n = d.length / 516;
    for (let i = 0; i < n; i++) { const o = d.readUInt32LE(i * 4) + down * row; if (!keep(Math.floor(o / row))) continue; where.push(o); types.push(d.subarray(n * 4 + i * 512, n * 4 + i * 512 + 512)); } }
  fs.writeFileSync(path.join(raw(OUTPUT), 'ground.bin.gz'), gzipSync(Buffer.concat([Buffer.from(Uint32Array.from(where).buffer), ...types]), { level: 9 })); console.log('ground:', where.length, 'squares');
  const code = 'import sys, numpy as np\nfrom PIL import Image\nImage.MAX_IMAGE_PIXELS = None\nload = lambda f: np.asarray(Image.open(f).convert("RGB"))\nsave = lambda a, f: Image.fromarray(a).save(f, lossless=True, quality=80, method=4)\nnew, old, out, grass, north, cut, shift = sys.argv[1:]; cut, shift = int(cut), int(shift)\nsave(np.vstack([load(new)[:cut], load(old)[cut - shift:]]), out)\nsave(load(grass)[:cut], north)';
  execFileSync('python3', ['-I', '-c', code, path.join(raw(RECORDED), 'campo.webp'), path.join(raw(TOWN), 'campo.webp'), path.join(raw(OUTPUT), 'campo.webp'), path.join(blood(RECORDED), 'quintal.webp'), path.join(raw(OUTPUT), 'north_grass.webp'), String((SHIFT + SEAM) / 2), String(SHIFT / 2)]);
}

function heights(p) {
  const w = JSON.parse(fs.readFileSync(path.join(p, 'world.json'))), b = gunzipSync(fs.readFileSync(path.join(p, 'height.bin'))), N = w.N, size = b.length / 2, H = new Uint16Array(size), rows = size / N;
  for (let z = 0, k = 0; z < rows; z++) for (let x = 0, q = 0; x < N; x++, k++) { const e = b[k] | b[k + size] << 8; q += (e >> 1) ^ -(e & 1); H[k] = (z ? H[k - N] : 0) + q; }
  return (x, z) => { const u = (x - w.X0) / w.C, v = (z - w.Z0) / w.C, i = u | 0, j = v | 0, a = u - i, c = v - j, k = j * N + i, [p, q, r, s] = [k, k + 1, k + N, k + N + 1].map(n => H[n] / 50); return a + c < 1 ? p + (q - p) * a + (r - p) * c : s + (r - s) * (1 - a) + (q - s) * (1 - c); };
}

function plants() {
  const files = p => ['mato.bin', 'far_plants.bin'].map(f => path.join(blood(p), f)), [near, far] = files(TOWN), all = readPlants(fs.readFileSync(near), fs.existsSync(far) && fs.readFileSync(far)), before = heights(path.join(TOWN, 'game/data')), now = heights(path.join(OUTPUT, 'game/data')); let moved = 0;
  for (const square of all.squares) { const d = square.plants = Buffer.from(square.plants); for (let o = 0; o < d.length; o += 14) { const x = d.readFloatLE(o), z = d.readFloatLE(o + 4), step = Math.round((now(x, z) - before(x, z)) * 64); if (Math.abs(step) < 3) continue; d.writeUInt16LE(d.readUInt16LE(o + 8) + step, o + 8); moved++; } }
  const split = splitPlants(all); files(OUTPUT).forEach((f, k) => fs.writeFileSync(f, [split.near, split.far][k])); console.log('plants moved with their ground:', moved);
}
const STEPS = { pavement, ground, plants };
for (const k of process.env.STEPS ? process.env.STEPS.split(',') : Object.keys(STEPS)) STEPS[k]();
