import fs from 'node:fs'; import zlib from 'node:zlib'; import { fileURLToPath, pathToFileURL } from 'node:url';
const PEOPLE = fileURLToPath(new URL('../../game/gente/', import.meta.url)), WASM = fileURLToPath(new URL('../../game/blood/jogo.wasm', import.meta.url));
const pad = b => Buffer.concat([b, Buffer.alloc(-b.length & 3, 32)]), file = (j, blob) => { const h = pad(Buffer.from(JSON.stringify(j, (k, v) => Object.is(v, -0) ? 'minus zero' : v).replaceAll('"minus zero"', '-0.0'))), n = Buffer.alloc(4); n.writeUInt32LE(h.length); return Buffer.concat([n, h, blob]); };
export const read = f => { const b = zlib.gunzipSync(fs.readFileSync(f)), n = b.readUInt32LE(0); return { j: JSON.parse(b.subarray(4, 4 + n)), blob: b.subarray(4 + n) }; };
export const streams = a => [['p', a.n * 3], ['nr', a.n * 3], ['uv', a.n * 2], ['si', a.n * 4], ['sw', a.n * 4], ['tp', a.n], ...a.t.map((t, k) => [['ix', k], t]), [['xi', 1], a.xi[0]], [['xi', 2], a.xi[0] * 12], ...a.fio.slice(0, 2).map((f, k) => [['fio', k, 1], f[0]]), [['fio', 2], a.n]]
  .map(([path, values]) => { const keys = [path].flat(), holder = keys.slice(0, -1).reduce((o, k) => o[k], a); return { holder, key: keys.at(-1), at: holder[keys.at(-1)], bytes: values * 2 }; });

function room() {
  const m = new WebAssembly.Module(fs.readFileSync(WASM)), e = new WebAssembly.Instance(m, { env: Object.fromEntries(WebAssembly.Module.imports(m).map(i => [i.name, () => 0])) }).exports; e.__wasm_call_ctors?.();
  if (!e.jogo_body_room) throw Error('game/blood/jogo.wasm is from before the bodies were split: run pipeline/blood/compila.sh first');
  return d => { const p = e.blood_alloc(d.length, 16) >>> 0; new Uint8Array(e.memory.buffer).set(d, p); const r = e.jogo_body_room(p, d.length); e.blood_free(p, d.length); return [Number(r & 0xFFFFFFFFn), Number(r >> 32n)]; };
}

export function split() {
  const { j, blob } = read(PEOPLE + 'gente.bin'), open = Buffer.from(blob), measure = room(); fs.mkdirSync(PEOPLE + 'body', { recursive: true });
  j.av.forEach((a, k) => {
    const body = JSON.parse(JSON.stringify({ k, s: a.s, n: a.n, t: a.t, p: a.p, nr: a.nr, uv: a.uv, si: a.si, sw: a.sw, tp: a.tp, ix: a.ix, xi: a.xi, fio: a.fio })), parts = []; let at = 0;
    for (const [i, s] of streams(a).entries()) { const mine = streams(body)[i]; parts.push(blob.subarray(s.at, s.at + s.bytes)); open.fill(0, s.at, s.at + s.bytes); mine.holder[mine.key] = at; at += s.bytes; }
    const d = file(body, Buffer.concat(parts)); a.room = measure(d);
    fs.writeFileSync(`${PEOPLE}body/${String(k).padStart(2, '0')}.bin`, zlib.gzipSync(d, { level: 9 }));
  });
  fs.writeFileSync(PEOPLE + 'people.bin', zlib.gzipSync(file(j, open), { level: 9 }));
  return j.av.map(a => a.room);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const rooms = split(), size = f => fs.statSync(PEOPLE + f).size; console.log('gente.bin', size('gente.bin'), '> people.bin', size('people.bin'), '+ 15 bodies', rooms.reduce((s, _, k) => s + size(`body/${String(k).padStart(2, '0')}.bin`), 0)); }
