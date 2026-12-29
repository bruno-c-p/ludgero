import { gunzipSync } from 'zlib';
export function open(d) {
  if (d[0] === 31 && d[1] === 139) d = gunzipSync(d);
  if (d.length < 8 || d.toString('latin1', 0, 4) !== 'PLN1') return { d, truncated: false };
  const n = d.readUInt32LE(4); if (n > d.length - 8) return { d: Buffer.alloc(0), truncated: true };
  const L = JSON.parse(d.subarray(8, 8 + n)), s = d.subarray(8 + n), o = Buffer.from(s);
  for (const [start, rows, c, w] of L) {
    const N = rows * c; if (start > o.length || N * w > o.length - start) return { d: Buffer.alloc(0), truncated: true };
    const t = s.subarray(start), stride = c * w;
    for (let k = 0; k < c; k++) {
      let a = 0, at = start + k * w; const i0 = k * rows, i1 = i0 + rows;
      if (w === 1) for (let i = i0; i < i1; i++, at += stride) { a = (a + t[i]) & 255; o[at] = a; }
      else if (w === 2) for (let i = i0; i < i1; i++, at += stride) { a = (a + (t[i] | t[i + N] << 8)) & 0xffff; o[at] = a & 255; o[at + 1] = a >> 8; }
      else if (w === 4) for (let i = i0; i < i1; i++, at += stride) { a = (a + ((t[i] | t[i + N] << 8 | t[i + 2 * N] << 16 | t[i + 3 * N] << 24) >>> 0)) >>> 0; o.writeUInt32LE(a, at); }
      else for (let i = i0; i < i1; i++, at += stride) { let x = 0; for (let b = 0; b < w; b++) x += t[i + b * N] * 2 ** (8 * b); a = (a + x) % 2 ** (8 * w); for (let b = 0; b < w; b++) o[at + b] = Math.floor(a / 2 ** (8 * b)) & 255; }
    }
  }
  return { d: o, truncated: false };
}
