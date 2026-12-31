const VBO = 0x8892, IBO = 0x8893;
export function watchDraws() {
  const buffers = new Map(), ofArray = new Map(), draws = [], vertices = new Set(); let array = 0, bound = 0, boundVertices = 0, filled = 0;
  const zeroRuns = d => { const l = []; for (let i = 0; i < d.length; i++) { if (d[i]) continue; let e = i; while (e < d.length && !d[e]) e++; if (e - i >= 6) l.push([i, e - i]); i = e; } return l; };
  const inLate = d => d.q.late.some(([at, n]) => d.at < at + n && at < d.at + d.n), empty = d => !d.q.d[d.at] && !d.q.d[d.at + (d.n >> 1)] && !d.q.d[d.at + d.n - 1];
  const gl = {
    gl_liga_vao: (mem, v) => { array = v; bound = ofArray.get(v) || 0; }, gl_liga_buffer: (mem, a, b) => { if (a === VBO) boundVertices = b; else if (a === IBO) { bound = b; ofArray.set(array, b); } },
    gl_dados: (mem, a, p, n) => { const d = new Uint32Array(mem(), p >>> 0, n); if (a === VBO) vertices[zeroRuns(d).some(r => r[1] >= 42) ? 'add' : 'delete'](boundVertices); else if (a === IBO) buffers.set(bound, { d: d.slice(), late: zeroRuns(d) }); },
    gl_reserva: (mem, a) => { if (a === IBO) buffers.delete(bound); else vertices.delete(boundVertices); },
    gl_dados_em: (mem, a, off, p, n) => { const q = a === IBO && buffers.get(bound); if (q) q.d.set(new Uint32Array(mem(), p >>> 0, n), off / 4); if (q && q.late.length || a === VBO && vertices.has(boundVertices)) filled += n; },
    gl_elementos: (mem, n, off) => { const q = buffers.get(ofArray.get(array)); if (q?.late.length) { const d = { q, at: off / 4, n }; d.hole = empty(d); draws.push(d); } },
  };
  return { gl, take: () => draws.splice(0), inLate, late: () => [...buffers.values()].filter(q => q.late.length).length, filled: () => { const n = filled; filled = 0; return n; } };
}
