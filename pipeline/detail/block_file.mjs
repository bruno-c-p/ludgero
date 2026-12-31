import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pack, unpack } from '../pack.mjs';

export const BLOCKS = new URL('../../game/arv/q/', import.meta.url);

export function openBlock(name) {
  const file = new URL(name + '.bin', BLOCKS), raw = readFileSync(file); let b = raw[0] === 31 ? gunzipSync(raw) : raw; if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), body = b.subarray(4 + n), was = JSON.stringify(head), end = head.detail_at ?? body.length;
  withoutDetail(head);
  return { name, file, raw, head, body, was, end };
}

export function withoutDetail(head) {
  delete head.detail_at; delete head.props;
  for (const w of head.obras) { w.malhas = w.malhas.filter(g => !g.detail); }
  if (head.comum) head.comum = head.comum.filter(g => !g.detail); head.obras = head.obras.filter(w => !w.detail);
}

export function saveBlock(block, meshes, pool = new Map(), nearOnly = false) {
  const parts = [], { head, body } = block; let at = block.end;
  const append = a => { const x = Buffer.from(a.buffer, a.byteOffset, a.byteLength), gap = (4 - at % 4) % 4; if (gap) { parts.push(Buffer.alloc(gap)); at += gap; } parts.push(x); at += x.length; return at - x.length; };
  const shared = !!head.comum, stored = new Map(); if (shared) for (const [key, piece] of pool) { stored.set(key, head.comum.length); head.comum.push(piece.save(append, shared, nearOnly)); }
  for (const [work, mesh] of meshes) { if (mesh.I.length + mesh.near.length) work.malhas.push(mesh.save(append, shared, nearOnly)); for (const [key, M] of mesh.uses) work.malhas.push(shared ? { detail: 1, de: stored.get(key), M } : { ...pool.get(key).save(append, shared, nearOnly), M: M.map(m => m.length > 5 ? m : matrix(m)) }); }
  if (at > block.end) head.detail_at = block.end;
  const text = JSON.stringify(head), whole = Buffer.concat([body.subarray(0, block.end), ...parts]); if (text === block.was && whole.equals(body)) return false;
  let j = Buffer.from(text); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const size = Buffer.alloc(4); size.writeUInt32LE(j.length);
  writeFileSync(block.file, pack(Buffer.concat([size, j, whole]))); return true;
}

const turns = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const matrix = M => { if (!M) return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; if (M.length > 5) return M; const [c, s] = turns[(M[3] || 0) & 3], l = M[4] ?? 1; return [c * l, 0, s, M[0], 0, 1, 0, M[1], -s * l, 0, c, M[2]]; };

export function* triangles({ head, body }, work) {
  for (const use of work.malhas) {
    const g = use.de === undefined ? use : head.comum[use.de], kinds = g.T.map(t => Math.round(t[0])), index = g.n < 65536 ? i => body.readUInt16LE(g.i + i * 2) : i => body.readUInt32LE(g.i + i * 4), part = (i, k) => g.m[k] + body.readUInt16LE(g.p + (i + g.n * k) * 2) / 65535 * g.e[k];
    for (const M of use.M?.length ? use.M : [null]) {
      const m = matrix(M), P = Array.from({ length: g.n }, (_, i) => { const x = part(i, 0), y = part(i, 1), z = part(i, 2); return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; });
      for (let t = 0; t < g.t; t += 3) { const i = index(t); yield { points: [P[i], P[index(t + 1)], P[index(t + 2)]], kind: kinds[body.readUInt16LE(g.k + i * 2)], color: [0, 1, 2].map(k => body[g.c + i + g.n * k]) }; }
    }
  }
}
