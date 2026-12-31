// Plays the real engine in Node (provas/desenho/banca.mjs), stands in a few places, and saves what culling needs: every mesh that is
// on the GPU before any visibility test, the camera, the occlusion grid, and what the engine's own tests answer.
//   node scene.mjs <engine.wasm> <output folder> <place number>
import fs from 'node:fs';
import path from 'node:path';
import { abre, banca } from '../../../provas/desenho/banca.mjs';
import { VERTEX_BYTES } from './lists.mjs';

export const SIZE = [1280, 720];
// the places of ../replay.mjs, and one far from downtown with the mesh weight of a phone
export const PLACES = [{ name: 'bairro à noite', x: -123.1, z: -429.7, yaw: .88, hour: 22 }, { name: 'praça de dia', x: 41, z: -28, yaw: 1.4, hour: 15 }, { name: 'avenida à noite', x: 60, z: -85, yaw: 2, hour: 22 }, { name: 'longe do centro', x: 420, z: 380, yaw: -2.4, hour: 15, weight: 2 }];
const BLOOD = path.join(import.meta.dirname, '../../../blood/jogo'), number = (file, pattern) => { const m = fs.readFileSync(path.join(BLOOD, file), 'utf8').match(pattern); if (!m) throw new Error(`${file}: could not find ${pattern}`); return +m[1]; };
export const packing = () => ({
  steps: ['x - X0', 'y \\+ 128\\.0', 'z - Z0'].map(t => number('folhas.blood', new RegExp(`limita\\(\\(${t}\\) \\* ([\\d.]+)`))),
  origin: [number('mundo.blood', /pub const X0: f32 = (-?[\d.]+)/), -128, number('mundo.blood', /pub const Z0: f32 = (-?[\d.]+)/)],
});
const TURNS = 8, VBO = 0x8892, IBO = 0x8893;

/** Follows the uploads, so the same bytes that WebGL would hold are at hand. An index buffer belongs to its vertex array. */
class Uploads {
  constructor() { this.buffers = new Map(); this.indexOf = new Map(); this.array = 0; this.bound = 0; this.view = [0, 0]; this.reports = {}; this.draws = null; }
  see(name, a, bench) {
    const memory = () => bench.e.memory.buffer, target = t => t === IBO ? this.indexOf.get(this.array) : this.bound;
    if (name === 'gl_liga_vao') this.array = a[0];
    else if (name === 'gl_liga_buffer') { if (a[0] === IBO) this.indexOf.set(this.array, a[1]); else if (a[0] === VBO) this.bound = a[1]; }
    else if (name === 'gl_reserva') this.buffers.set(target(a[0]), new Uint8Array(a[1]));
    else if (name === 'gl_dados_em') this.buffers.get(target(a[0]))?.set(new Uint8Array(memory(), a[2] >>> 0, (a[3] >>> 0) * 4), a[1]);
    else if (name === 'gl_copia_dados') this.buffers.get(a[1]).set(this.buffers.get(a[0]).subarray(a[2], a[2] + a[4]), a[3]);
    else if (name === 'gl_apaga_buffer') this.buffers.delete(a[0]);
    else if (name === 'gl_janela') this.view = [a[2], a[3]];
    else if (name === 'pagina_relato') { if (a[0] > 100) this.reports[a[0]] = new Uint32Array(memory(), a[1] >>> 0, a[2] >>> 0).slice(); }
    else if (this.draws && (name === 'gl_varios' || name === 'gl_varios_curtos')) this.draws.push({ array: this.array, bytes: name === 'gl_varios' ? 4 : 2, view: this.view, list: new Int32Array(memory(), a[0] >>> 0, a[1] >>> 0).slice() });
  }
}

/** One vertex buffer and one index buffer for every page, with `pages` saying where each one went. */
function joinPages(table, uploads) {
  const pages = []; let vertices = 0, indices = 0;
  for (let i = 0; i < table.length; i += 6) { const [nv, ni, array, vbo, ibo, bytes] = table.subarray(i, i + 6); pages.push({ nv, ni, array, vbo, ibo, bytes, vertex: vertices, index: indices }); vertices += nv; indices += ni; }
  const vertex = new Uint8Array(vertices * VERTEX_BYTES), index = new Uint32Array(indices);
  for (const p of pages) if (p.nv) {
    vertex.set(uploads.buffers.get(p.vbo), p.vertex * VERTEX_BYTES); const raw = uploads.buffers.get(p.ibo), from = p.bytes === 2 ? new Uint16Array(raw.buffer) : new Uint32Array(raw.buffer);
    for (let k = 0; k < p.ni; k++) index[p.index + k] = from[k] + p.vertex;
  }
  return { pages, vertex, index };
}

/** Ranges as [leaf, band, first index, count] in drawing order, with the number of ranges of each group. */
function joinRanges(all, pages) {
  const groups = [], out = []; for (let at = 0; at < all.length;) { const n = all[at++]; groups.push(n); for (let k = 0; k < n; k++, at += 5) out.push(all[at], all[at + 1], pages[all[at + 2]].index + all[at + 3], all[at + 4]); }
  return { groups, ranges: Uint32Array.from(out) };
}

const middle = l => l.sort((a, b) => a - b)[l.length >> 1];
/** Microseconds per call, in batches of 20 so the clock does not matter. */
const clock = (f, rounds = 24) => { const l = []; for (let i = 0; i < rounds; i++) { const t = performance.now(); for (let k = 0; k < 20; k++) f(); l.push((performance.now() - t) * 50); } return middle(l); };

export async function capture(engine, folder, place) {
  const where = PLACES[place], uploads = new Uploads(), bench = await banca({ olho: (...a) => uploads.see(...a), qualidade: 1, peso: where.weight ?? 1, engine }), { e, jogo } = bench;
  abre(bench); if (bench.erros.length || bench.numero(0) !== 1) throw new Error(`the city did not open: ${bench.erros[0] ?? 'not ready'}`);
  const frame = () => bench.quadro(1 / 60, ...SIZE), report = k => uploads.reports[k];
  e.jogo_abriu(jogo); e.jogo_estado(jogo, 1); e.jogo_vai(jogo, where.x, where.z, where.yaw, where.hour);
  for (let i = 0; i < 2000 && (i < 200 || bench.numero(0) !== 1); i++) frame();
  const inventory = () => { e.jogo_culling_scene(jogo); return [101, 102, 103, 107].map(report); }, same = (a, b) => a.every((x, i) => Buffer.compare(Buffer.from(x.buffer), Buffer.from(b[i].buffer)) === 0);
  /** Null when a mesh arrived or moved between two views. */
  const look = first => {
    const { pages, vertex, index } = joinPages(first[3], uploads), { groups, ranges } = joinRanges(first[2], pages), byArray = new Map(pages.map(p => [p.array, p]));
    const ranged = draws => { const out = []; for (const { array, bytes, list } of draws) for (let k = 0; k < list.length; k += 2) out.push(byArray.get(array).index + list[k] / bytes, list[k + 1]); return Uint32Array.from(out); };
    const parts = { vertex, index, blocks: first[0], leaves: first[1], ranges }, views = [];
    for (let i = 0; i < TURNS; i++) {
      e.jogo_olha(jogo, Math.PI * 2 / TURNS, i % 2 ? .12 : -.12); for (let k = 0; k < 6; k++) frame();
      uploads.draws = []; frame(); const real = uploads.draws.filter(d => d.view[0] === SIZE[0] && d.view[1] === SIZE[1] && byArray.has(d.array)); uploads.draws = null;
      if (!same(first, inventory())) return null;
      e.jogo_culling_view(jogo); const reference = [0, 1, 2].map(k => { e.jogo_culling_reference(jogo, k); return Uint32Array.from(new Float32Array(report(106).buffer)); });
      uploads.draws = []; e.jogo_culling_frame(jogo); const replayed = uploads.draws.filter(d => byArray.has(d.array)); uploads.draws = null;
      Object.assign(parts, { [`view${i}`]: report(104), [`grid${i}`]: report(105), [`distance${i}`]: reference[0], [`planes${i}`]: reference[1], [`occlusion${i}`]: reference[2], [`drawn${i}`]: ranged(real), [`replayed${i}`]: ranged(replayed) });
      views.push({ decide: clock(() => e.jogo_culling_frame(jogo)), grid: clock(() => e.jogo_culling_grid(jogo)), frame: clock(frame, 3), calls: real.length });
    }
    return { size: SIZE, place: where, packing: packing(), groups, pages: pages.filter(p => p.nv).length, views, parts };
  };
  // blocks keep arriving, and then Jogo.arruma packs the pages, which takes about 250 frames a sweep: turns until 960 frames change nothing
  const settle = () => { let first = inventory(); for (let still = 0; still < 960;) { if (++waited > 600) throw new Error('the meshes on the GPU never settle'); for (let k = 0; k < 40; k++) { e.jogo_olha(jogo, Math.PI * 2 / 240, 0); frame(); } const now = inventory(); still = same(first, now) ? still + 40 : 0; first = now; } return first; };
  let waited = 0, seen = null; while (!seen) seen = look(settle());
  save(folder, place, seen);
}

function save(folder, place, { parts, ...about }) {
  fs.mkdirSync(folder, { recursive: true }); const table = {}, chunks = []; let at = 0;
  for (const [name, a] of Object.entries(parts)) { table[name] = [at, a.byteLength]; chunks.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); at += a.byteLength; }
  fs.writeFileSync(path.join(folder, `${place}.bin`), Buffer.concat(chunks)); fs.writeFileSync(path.join(folder, `${place}.json`), JSON.stringify({ ...about, table }));
}

if (process.argv[1] === import.meta.filename) { const [engine, folder, place] = process.argv.slice(2); await capture(path.resolve(engine), folder, +place); }
