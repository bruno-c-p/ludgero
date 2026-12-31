export const BLOCK = 256, VERTEX_BYTES = 24;

export function openScene(about, bytes) {
  const scene = { ...about, views: about.views.map(v => ({ ...v })) };
  for (const [name, [at, size]] of Object.entries(about.table)) {
    const [, word, number] = /^([a-z]+)(\d*)$/.exec(name), a = name === 'vertex' ? new Uint8Array(bytes, at, size) : new Uint32Array(bytes, at, size / 4);
    if (number === '') scene[word] = a; else scene.views[number][word] = a;
  }
  return scene;
}

export function padRanges({ groups, ranges }) {
  const first = []; let blocks = 0; for (const n of groups) { first.push(blocks); blocks += Math.ceil(n / BLOCK); }
  const out = new Uint32Array(Math.max(1, blocks) * BLOCK * 4); let from = 0; groups.forEach((n, g) => { out.set(ranges.subarray(from, from + n * 4), first[g] * BLOCK * 4); from += n * 4; });
  return { ranges: out, first, blocks: Math.max(1, blocks) };
}

export function visible({ groups, ranges }, seen) {
  const list = [], counts = []; let at = 0, solid = 0;
  for (const n of groups) { solid = counts.length === 3 ? list.length / 2 : solid; let sum = 0; for (let k = 0; k < n; k++, at += 4) if (ranges[at + 1] < seen[ranges[at]]) { list.push(ranges[at + 2], ranges[at + 3]); sum += ranges[at + 3]; } counts.push(sum); }
  return { ranges: list, solid, counts };
}
export function expand(index, list) { let n = 0; for (let i = 1; i < list.length; i += 2) n += list[i]; const out = new Uint32Array(n); let at = 0; for (let i = 0; i < list.length; i += 2) { out.set(index.subarray(list[i], list[i] + list[i + 1]), at); at += list[i + 1]; } return out; }

export function missing(size, list, drawn) { const has = new Uint8Array(size); for (let i = 0; i < drawn.length; i += 2) has.fill(1, drawn[i], drawn[i] + drawn[i + 1]); let n = 0; for (let i = 0; i < list.length; i += 2) for (let k = list[i]; k < list[i] + list[i + 1]; k++) n += 1 - has[k]; return n; }

export function compareSeen(cpu, gpu) { let lost = 0, extra = 0; for (let i = 0; i < cpu.length; i++) { lost += gpu[i] < cpu[i]; extra += gpu[i] > cpu[i]; } return { lost, extra }; }

export function cameraOf(view) {
  const f = new Float32Array(view.buffer, view.byteOffset, view.length), m = f.slice(26, 42), [jx, jy] = f.subarray(42, 44);
  for (let k = 0; k < 4; k++) { m[k * 4] -= jx * 2 * m[k * 4 + 3]; m[k * 4 + 1] -= jy * 2 * m[k * 4 + 3]; } return m;
}

export function outside({ blocks, leaves }) {
  const place = (a, at) => new Float32Array(a.buffer, a.byteOffset + at * 4, 6); let n = 0;
  for (let k = 0; k < leaves.length; k += 8) { const at = leaves[k + 6] * 10, leaf = place(leaves, k), block = place(blocks, at); n += !(blocks[at + 9] & 2) && [0, 1, 2].some(c => leaf[c] < block[c] || leaf[c + 3] > block[c + 3]); }
  return n;
}
