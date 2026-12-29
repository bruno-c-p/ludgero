import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/blood/', MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = constant('X0'), Z0 = constant('Z0'), LX = constant('LADO_X'), LZ = constant('LADO_Z'), inside = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
const isWall = new Function('tipo', 'return ' + fs.readFileSync(ROOT + 'blood/jogo/tons.blood', 'utf8').match(/pub fn da_parede\(tipo: u32\) -> bool \{ (.+) \}/)[1].replace(/&&/g, '&&'));

const d = fs.readFileSync(G + 'detalhe.bin'), n = d.readUInt32LE(0), base = 4 + n; let t = d.subarray(4, base); if (t[0] === 31) t = zlib.gunzipSync(t);
const J = JSON.parse(t), nl = Math.max(-1, ...J.blocos.map(q => q.l ?? -1)) + 1, parts = [];
for (let k = 0; k < nl; k++) parts.push(fs.existsSync(G + `detalhe/${k}.bin`) ? fs.readFileSync(G + `detalhe/${k}.bin`) : null);
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const fits = (q, P) => q.at + q.t <= P.length;
const bytes = q => { const P = q.l === undefined ? d.subarray(base) : parts[q.l]; if (!P || !fits(q, P)) return null; return open(P.subarray(q.at, q.at + q.t)).d; };
if (MUTATED) { const q = J.blocos.find(q => q.l !== undefined); J.blocos[0].c[0] += 50; J.linhas.length -= 400; J.blocos.find(q => q.l === undefined && q !== J.blocos[0]).nv -= 1; J.blocos.push({ ...q, l: nl + 1 }); J.solidos.n += 1; parts[0] = Buffer.concat([parts[0], Buffer.alloc(1)]); J.pecas[0].perto.nv -= 1; J.linhas[0] = [J.linhas[0][0] + 1, ...J.linhas[0].slice(1)]; parts[nl - 1] = null; }

const used = [new Uint8Array(d.length - base), ...parts.map(p => p ? new Uint8Array(p.length) : null)], mark = q => used[q.l === undefined ? 0 : q.l + 1]?.fill(1, q.at, q.at + q.t);
const r = { arq: [], tam: [], ind: [], linha: [], tipo: [], caixa: [], mundo: [] }; let worst = 0, wallPoints = 0;
J.blocos.forEach((q, i) => {
  const b = bytes(q); if (!b) return r.arq.push(`block ${i}: ${q.l === undefined ? 'detalhe.bin' : 'detalhe/' + q.l} [${q.at}, ${q.at + q.t})`); mark(q);
  if (b.length !== (q.nv * 7 + q.ni) * 4) return r.tam.push(`block ${i}: ${b.length} bytes, (nv*7+ni)*4 = ${(q.nv * 7 + q.ni) * 4}`);
  for (let k = 0; k < q.ni; k++) if (b.readUInt32LE((q.nv * 7 + k) * 4) >= q.nv) { r.ind.push(`block ${i}`); break; }
  const [x0, x1, y0, y1, z0, z1] = q.c; let m = 0;
  for (let k = 0; k < q.nv; k++) { const x = b.readInt32LE(k * 28) / 1024, y = b.readInt32LE(k * 28 + 4) / 1024, z = b.readInt32LE(k * 28 + 8) / 1024; m = Math.max(m, x0 - x, x - x1, y0 - y, y - y1, z0 - z, z - z1);
    if (!inside(x, z)) { r.mundo.push(`block ${i}: (${x}, ${z})`); break; }
    const tp = b.readUInt32LE(k * 28 + 12) >>> 24; if (!isWall(tp)) continue; wallPoints++; const l = b.readUInt32LE(k * 28 + 24);
    if (l >= J.linhas.length) { r.linha.push(`block ${i} point ${k}: line ${l} de ${J.linhas.length}`); break; } if (J.linhas[l][0] !== tp) { r.tipo.push(`block ${i} point ${k}: type ${tp}, line ${l} of type ${J.linhas[l][0]}`); break; } }
  worst = Math.max(worst, m); if (m > 1) r.caixa.push(`block ${i}: sticks out ${m.toFixed(1)} m`);
});
const rp = { arq: [], tam: [], ind: [], lista: [] };
J.pecas.forEach(p => { for (const w of ['perto', 'longe']) { const q = p[w], b = bytes(q); if (!b) { rp.arq.push(`${p.nome} ${w}`); continue; } mark(q); if (b.length !== (q.nv * 7 + q.ni) * 4) rp.tam.push(`${p.nome} ${w}: ${b.length}`); for (let k = 0; k < q.ni; k++) if (b.readUInt32LE((q.nv * 7 + k) * 4) >= q.nv) { rp.ind.push(`${p.nome} ${w}`); break; } }
  const b = bytes(p.lista); if (!b) return rp.arq.push(`${p.nome} list`); mark(p.lista); if (b.length !== p.n * 28) rp.lista.push(`${p.nome}: ${b.length} bytes for n ${p.n}`);
  for (let k = 0; k < b.length / 28; k++) if (!inside(b.readFloatLE(k * 28), b.readFloatLE(k * 28 + 8))) { rp.lista.push(`${p.nome} ${k}: (${b.readFloatLE(k * 28)}, ${b.readFloatLE(k * 28 + 8)})`); break; } });
const rs = []; { const b = bytes(J.solidos); mark(J.solidos); if (!b || b.length !== J.solidos.n * 36) rs.push(`solids: ${b?.length} bytes for n ${J.solidos.n}`); else for (let k = 0; k < J.solidos.n; k++) if (!inside(b.readInt32LE(k * 36) / 1000, b.readInt32LE(k * 36 + 4) / 1000)) { rs.push(`solid ${k}`); break; }
  const g = bytes(J.rampas); mark(J.rampas); if (!g || g.length % 28) rs.push(`ramps: ${g?.length} bytes`); else for (let k = 0; k < g.length / 28; k++) if (!inside(g.readInt32LE(k * 28) / 10000, g.readInt32LE(k * 28 + 4) / 10000)) { rs.push(`ramp ${k}`); break; } }

{ const f = []; parts.forEach((p, k) => { if (!p) f.push(`detalhe/${k}.bin missing`); }); f.push(...fs.readdirSync(G + 'detalhe').filter(x => !/^\d+\.bin$/.test(x) || +x.split('.')[0] >= nl).map(x => `detalhe/${x} extra`));
  report('PROVED', 'D0', !f.length, `the blocks cite neighbourhoods 0..${nl - 1} and detalhe/ has exactly those files`, f); }
report('PROVED', 'D1', !r.arq.length && !rp.arq.length, `the ${J.blocos.length} blocks and the ${J.pecas.length} parts fall whole inside their file`, [...r.arq, ...rp.arq]);
report('PROVED', 'D2', !r.tam.length && !rp.tam.length, 'every mesh opens to exactly (nv*7+ni)*4 bytes, which is what traduz asks for, with nothing left over', [...r.tam, ...rp.tam]);
report('PROVED', 'D3', !r.ind.length && !rp.ind.length, 'no mesh index goes past nv', [...r.ind, ...rp.ind]);
report('PROVED', 'D4', !r.linha.length, `the ${wallPoints} wall points (da_parede in tons.blood) point to lines that exist, out of ${J.linhas.length}`, r.linha);
report('PROVED', 'D5', !r.tipo.length, 'the line of each wall point has the same type as the point: the line swap in emenda_sul.mjs did not mix walls', r.tipo);
report('PROVED', 'D6', !r.mundo.length && !r.caixa.length, `every block point is in the world and less than 1 m from the block's box (worst: ${worst.toFixed(3)} m)`, [...r.mundo, ...r.caixa]);
report('PROVED', 'D7', !rp.lista.length && !rs.length, 'the part lists have 28 bytes per part, the solids 36 and the ramps 28, all inside the world', [...rp.lista, ...rs]);
{ const f = []; used.forEach((u, k) => { if (!u) return; const s = u.indexOf(0); if (s >= 0) f.push(`${k ? 'detalhe/' + (k - 1) : 'detalhe.bin'}: byte ${s} de ${u.length} without an owner`); }); report('PROVED', 'D8', !f.length, 'every byte of detalhe.bin and of detalhe/ belongs to some stretch of the index', f); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
