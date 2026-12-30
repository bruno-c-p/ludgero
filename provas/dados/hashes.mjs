import fs from 'fs'; import { createHash } from 'crypto'; import { brotliDecompressSync } from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), GAME = ROOT + 'game/', B = GAME + 'blood/';
const i = process.argv.indexOf('--muta'), MUTATED = i > 0 ? B + process.argv[i + 1] : null;
const read = f => { const d = fs.readFileSync(f); if (f === MUTATED) { const c = Buffer.from(d); c[c.length - 1] ^= 1; return c; } return d; };
const { SOMAS, CEDO, CEDO_CELULAR, CEDO_COMPUTADOR } = await import(B + 'somas.js');
const version = fs.readFileSync(ROOT + 'pipeline/blood/versao.mjs', 'utf8'), packScript = fs.readFileSync(ROOT + 'pipeline/blood/packs.mjs', 'utf8');
const DATA = eval(version.match(/const DATA_DIRS = (\[[^\]]*\])/)[1]);
const core = new Function('gunzipSync', 'return ' + packScript.match(/function payload[^\n]*/)[0])((await import('zlib')).gunzipSync);
const join = l => { const h = Buffer.alloc(4 + 4 * l.length); h.writeUInt32LE(l.length, 0); l.forEach((d, i) => h.writeUInt32LE(d.length, 4 + 4 * i)); return Buffer.concat([h, ...l]); };
const hashOf = (d, n) => createHash('sha256').update(d).digest('hex').slice(0, n);

const hashes = new Map(); for (const [p, l] of Object.entries(SOMAS)) for (const x of l.split('|')) { const [n, s] = x.split(' '); hashes.set(p + n, s); }
const j = process.argv.indexOf('--some'); if (j > 0) hashes.delete(process.argv[j + 1]);
const res = [];
const report = (expected, id, ok, claim, bad) => res.push({ expected, id, v: ok ? 'PROVED' : 'REFUTED', claim: claim + (bad.length ? ` (${bad.length}: ${bad.slice(0, 4).join(', ')})` : '') });

{ const r = []; for (const [u, s] of hashes) { if (!fs.existsSync(B + u)) { r.push(u + ' missing'); continue; } if (hashOf(read(B + u), s.length) !== s) r.push(u); } report('PROVED', 'S1', !r.length, `the ${hashes.size} hashes in somas.js match the files`, r); }
{ const r = []; let n = 0; for (const d of DATA) { const p = d === 'blood' ? '' : d.startsWith('blood/') ? d.slice(6) + '/' : `../${d}/`; if (!fs.existsSync(GAME + d)) continue; for (const f of fs.readdirSync(GAME + d, { withFileTypes: true })) if (f.isFile() && /\.(bin|json|webp|jpg)$/.test(f.name)) { n++; if (!hashes.has(p + f.name)) r.push(p + f.name); } } report('PROVED', 'S2', !r.length, `the ${n} data files in the DADOS folders are in somas.js`, r); }
const lists = [['D', CEDO], ['L', CEDO_CELULAR], ['P', CEDO_COMPUTADOR]];
{ const r = []; for (const [, t] of lists) for (const x of t) if (x) for (const u of x.split(/[;|]/)) if (!hashes.has(u)) r.push(u); report('PROVED', 'S3', !r.length, 'every file in the CEDO lists has a hash and exists', r); }

const packs = []; for (const [letter, t] of lists) t.forEach((x, g) => { if (x) x.split(';').forEach((c, k) => { const l = c.split('|'); if (l.length > 1) packs.push({ label: `pac/${letter}${g}.${k}`, l }); }); });
{ const r = []; for (const p of packs) { const a = B + p.label + '.bin'; if (!fs.existsSync(a) || !read(a).equals(join(p.l.map(u => read(B + u))))) r.push(p.label); } report('PROVED', 'T1', !r.length, `the ${packs.length} pac/*.bin packs are the exact joining of the files in the lists`, r); }
const twins = [...hashes.keys()].filter(u => u.endsWith('.b.bin'));
const open = u => brotliDecompressSync(read(B + u));
{ const r = []; for (const g of twins) { const base = g.slice(0, -6), p = packs.find(p => p.label === base); let want;
  if (p) want = join(p.l.map(u => core(u, read(B + u))));
  else { const o = ['.bin', '.json'].map(e => base + e).find(u => fs.existsSync(B + u)); if (!o) { r.push(g + ' without original'); continue; } want = core(o, read(B + o)); }
  if (!open(g).equals(want)) r.push(g); }
  report('PROVED', 'T2', !r.length, `the ${twins.length} .b.bin twins open to the original without the outer gzip`, r); }
{ const r = [], latent = []; for (const p of packs) { if (!hashes.has(p.label + '.b.bin')) continue; for (const u of p.l) if (/^(piso|detalhe)\//.test(u)) { const d = read(B + u); if (!core(u, d).equals(d)) r.push(`${p.label}:${u}`); } }
  for (const d of ['piso', 'detalhe']) for (const f of fs.readdirSync(B + d)) { const u = `${d}/${f}`, b = read(B + u); if (!core(u, b).equals(b)) latent.push(u); }
  const x = { expected: 'LATENT', id: 'T3', v: r.length ? 'REFUTED' : latent.length ? 'LATENT' : 'PROVED', claim: r.length ? `piso/ or detalhe/ reaches the game opened through a pack's twin (${r.slice(0, 4).join(', ')})` : `no piso/ or detalhe/ in a pack with a twin is a single gzip today, but ${latent.length} in piso/ and detalhe/ are (${latent.slice(0, 3).join(', ')}) and would arrive opened if startup_files.json put them in a pack` };
  res.push(x); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
