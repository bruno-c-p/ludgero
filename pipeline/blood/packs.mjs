// - x.b.bin is the same content in Brotli, without the inner gzip. Safari opens it natively since 18.4; the other browsers use x.bin.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { brotliCompressSync, gunzipSync, gzipSync, constants as Z } from 'zlib'; import { fileURLToPath } from 'url';
const B = fileURLToPath(new URL('../../game/blood/', import.meta.url)), FOLDER = B + 'pac/', BUILT = new URL('packs.json', import.meta.url);
const SMALL = 300e3, FULL = 1.2e6, MIN_SAVING = 4096, PHOTO = /\.(webp|jpg)$/;
function payload(u, d) { if (d[0] !== 31 || d[1] !== 139) return d; try { const c = gunzipSync(d), n = d.length; return c.length === d.readUInt32LE(n - 4) ? c : d; } catch { return d; } }
const join = l => { const h = Buffer.alloc(4 + 4 * l.length); h.writeUInt32LE(l.length, 0); l.forEach((d, i) => h.writeUInt32LE(d.length, 4 + 4 * i)); return Buffer.concat([h, ...l]); };
const brotli = d => brotliCompressSync(d, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_LGWIN]: 22, [Z.BROTLI_PARAM_SIZE_HINT]: d.length } });
function groups(l) {
  const r = [], open = {}; for (const u of l) {
    const n = fs.statSync(B + u).size; if (n >= SMALL) { r.push([u]); continue; }
    const k = PHOTO.test(u); let g = open[k]; if (!g || g.n + n > FULL) { g = open[k] = { n: 0, l: [] }; r.push(g.l); } g.l.push(u); g.n += n;
  } return r;
}
export function packs() {
  const early = JSON.parse(fs.readFileSync(new URL('startup_files.json', import.meta.url))), before = fs.existsSync(BUILT) ? JSON.parse(fs.readFileSync(BUILT)) : {}, now = {}; fs.mkdirSync(FOLDER, { recursive: true }); let rebuilt = 0;
  const lists = [['D', early.dos], ['L', early.celular], ['P', early.computador]].map(([letter, rounds]) => rounds.map((l, t) => groups(l.filter(u => fs.existsSync(B + u))).map((g, i) => {
    const single = g.length === 1, name = single ? g[0].replace(/\.(bin|json)$/, '') : `pac/${letter}${t}.${i}`; if (single && PHOTO.test(name)) return g[0];
    const data = g.map(u => fs.readFileSync(B + u)), h = createHash('sha256'); g.forEach((u, k) => h.update(u + ' ' + data[k].length + '\n').update(data[k])); const s = h.digest('hex').slice(0, 16), b = `${B}${name}.b.bin`, a = `${B}${name}.bin`;
    if (before[name]?.s === s && fs.existsSync(b) === before[name].b && (single || fs.existsSync(a))) now[name] = before[name];
    else {
      if (process.argv.includes('--confere')) { console.log('Stale pack:', name); process.exit(1); }
      const whole = single ? data[0] : join(data), raw = g.map((u, k) => payload(u, data[k])), photo = PHOTO.test(g[0]);
      if (!single) fs.writeFileSync(a, whole); const z = photo ? null : brotli(single ? raw[0] : join(raw)); // Cloudflare already sends .json compressed
      const worth = !!z && (g[0].endsWith('.json') && single ? gzipSync(whole).length : whole.length) - z.length >= MIN_SAVING; if (worth) fs.writeFileSync(b, z); else fs.rmSync(b, { force: true });
      now[name] = { s, b: worth }; rebuilt++;
    }
    return g.join('|');
  }).join(';')));
  const t = JSON.stringify(now).replaceAll('},', '},\n') + '\n'; if (process.argv.includes('--confere') && fs.readFileSync(BUILT, 'utf8') !== t) { console.log('Stale pack list: packs.json'); process.exit(1); }
  for (const n in before) if (!now[n]) { fs.rmSync(`${B}${n}.b.bin`, { force: true }); if (n.startsWith('pac/')) fs.rmSync(`${B}${n}.bin`, { force: true }); }
  if (!fs.existsSync(BUILT) || fs.readFileSync(BUILT, 'utf8') !== t) fs.writeFileSync(BUILT, t);
  if (rebuilt) console.log(rebuilt, 'packs rebuilt'); return lists;
}
