import { readFileSync } from 'node:fs';
import path from 'node:path';
import { banca, roteiro } from './banca.mjs';
import { program, isSampler, targetOf, DEVICES } from './glsl.mjs';
import { RAIZ } from './raiz.mjs';

const which = process.argv.slice(2).find(x => !x.startsWith('--')) || 'celular';
const mutation = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
const MUTATIONS = {
  double_release: 'E1',
  double_delete: 'E2',
  sky_without_program: 'E3',
  unit_zero: 'E4',
  target_and_sampler: 'E6',
  lost_use: 'E7',
  misalign: 'E8',
  crooked_stride: 'E9',
  integer_attribute: 'E10',
};
if (mutation && !MUTATIONS[mutation]) throw new Error('--muta unknown: ' + mutation);
const CONFIG = { computador: { celular: 0, qualidade: 2, aperta: false, device: 'computador' }, celular: { celular: 1, qualidade: 1, peso: 2, aperta: true, device: 'celular' } }[which];
const EXPECTED = {
  computador: { E1: 'PROVED', E2: 'PROVED', E3: 'PROVED', E4: 'PROVED', E5: 'REFUTED', E6: 'PROVED', E7: 'PROVED', E8: 'PROVED', E9: 'PROVED', E10: 'PROVED' },
  celular: { E1: 'PROVED', E2: 'PROVED', E3: 'PROVED', E4: 'PROVED', E5: 'REFUTED', E6: 'PROVED', E7: 'PROVED', E8: 'PROVED', E9: 'PROVED', E10: 'PROVED' },
}[which];
if (mutation) EXPECTED[MUTATIONS[mutation]] = 'REFUTED';

const K = Object.fromEntries([...readFileSync(path.join(RAIZ, 'blood/placa/gl.blood'), 'utf8').matchAll(/pub const (\w+): [ui]32 = (0x[0-9A-Fa-f]+|\d+)/g)].map(m => [m[1], Number(m[2])]));
const OUTSIDE = 'page';
const S = { prog: 0, vao: 0, le: 0, write: 0, viewport: 'game', units: new Map(), dirty: new Set(), attachments: new Map(), uniformValues: new Map() };
const unitAt = u => { let x = S.units.get(u); if (!x) S.units.set(u, x = new Map()); return x; };
const failures = { E1: [], E2: [], E3: [], E4: [], E5: [], E6: [], E7: [], E8: [], E9: [], E10: [] };
const BYTES = { 0x1400: 1, 0x1401: 1, 0x1402: 2, 0x1403: 2, 0x1404: 4, 0x1405: 4, 0x1406: 4, 0x140B: 2 };
const note = (id, t) => { if (failures[id].length < 400) failures[id].push(t); };
const cache = new Map();
let B = null, frame = 0, call = '';

const TYPES = {
  gl_usa: [['prog', 0]], gl_uniforme: [['prog', 0]], gl_programa_pronto: [['prog', 0]],
  gl_liga_buffer: [['buffer', 1]], gl_apaga_buffer: [['buffer', 0]], gl_liga_vao: [['vao', 0]], gl_apaga_vao: [['vao', 0]],
  gl_liga_tex: [['tex', 2]], gl_apaga_tex: [['tex', 0]], gl_alvo_tex: [['tex', 1]], gl_alvo_camada: [['tex', 1]], gl_aperta_ceu: [['tex', 0]], gl_aperta_foto: [['tex', 0]], gl_aperta_camada: [['tex', 0], ['tex', 2]],
  gl_liga_alvo: [['alvo', 1]], gl_apaga_alvo: [['alvo', 0]], gl_apaga_amostras: [['amostras', 0]], gl_copia_dados: [['buffer', 0], ['buffer', 1]],
  gl_u1i: [['uniforme', 0]], gl_u1f: [['uniforme', 0]], gl_u4f: [['uniforme', 0]], gl_um4: [['uniforme', 0]], gl_uv4: [['uniforme', 0]],
};
const DELETES = new Set(['gl_apaga_buffer', 'gl_apaga_vao', 'gl_apaga_tex', 'gl_apaga_alvo', 'gl_apaga_amostras']);

function samplers(n) {
  let c = cache.get(n); if (c) return c;
  const P = program(B.programas.get(n), DEVICES[CONFIG.device]);
  c = [...P.uv, ...P.uf].filter(u => isSampler(u.tipo) && u.usado).filter((u, i, l) => l.findIndex(x => x.nome === u.nome) === i);
  c.inputs = [...P.pv.matchAll(/layout\s*\(\s*location\s*=\s*(\d+)\s*\)\s*in\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+(\w+)/g)].map(m => ({ k: +m[1], tipo: m[2], nome: m[3] }));
  cache.set(n, c); return c;
}

function swap(x, v) { if (S[x] !== v) S.dirty.add(x); S[x] = v; }

function compressed(dest, layer) {
  swap('prog', OUTSIDE); swap('vao', 0); swap('le', 0); swap('write', 0); swap('viewport', OUTSIDE);
  unitAt(0).set(K.T2, layer < 0 ? dest : 0); unitAt(1).set(K.T2, 0); if (layer >= 0) unitAt(1).set(K.T2A, dest);
}

function draw(name) {
  const where = `frame ${frame} ${name}`;
  for (const x of name === 'gl_limpa' ? ['write'] : ['prog', 'vao', 'write', 'viewport']) if (S.dirty.has(x)) note('E3', `${where}: ${x} was changed by the page and the game did not bind it again`);
  if (name === 'gl_limpa') return;
  const p = S.prog; if (p === OUTSIDE || !p) { note('E3', `${where}: no game program`); return; }
  const used = new Map();
  if (mutation === 'target_and_sampler') { const t = [...(S.attachments.get(S.write) || [])][0], x = samplers(p)[0]; if (t && x) unitAt(S.uniformValues.get(p)?.get(x.nome) ?? 0).set(targetOf(x.tipo), t); }
  for (const a of samplers(p)) {
    const u = S.uniformValues.get(p)?.get(a.nome) ?? 0, target = targetOf(a.tipo);
    const types = used.get(u) || new Set(); types.add(a.tipo); used.set(u, types);
    const t = S.units.get(u)?.get(target) ?? 0;
    if (!t || B.O[t]?.tipo !== 'tex') note('E5', `${where}: program ${p} reads ${a.nome} (${a.tipo}) on unit ${u}, where there is no live texture of that type`);
    if (t && [S.write].some(f => S.attachments.get(f)?.has(t))) note('E6', `${where}: program ${p} reads ${a.nome} (texture ${t}) and writes to target ${S.write}, which has the same texture`);
    if (u >= 32) note('E4', `${where}: ${a.nome} on unit ${u}, past the 32 every WebGL 2 has (MAX_COMBINED_TEXTURE_IMAGE_UNITS)`);
  }
  for (const x of samplers(p).inputs) if (/^(u?int|[iu]vec[234])$/.test(mutation === 'integer_attribute' ? 'uint' : x.tipo)) note('E10', `${where}: program ${p} reads ${x.nome} (${x.tipo}) at location ${x.k}; the bridge only binds fractional attributes`);
  for (const [u, types] of used) if (types.size > 1) note('E4', `${where}: program ${p}, unit ${u} with samplers of different types (${[...types].join(', ')}): the GPU refuses the draw`);
}

let pending = 0, uses = 0;
function observe(name, a) {
  call = name;
  if (pending) { const h = pending; pending = 0; observe('gl_apaga_buffer', [h]); }
  if (mutation === 'double_delete' && name === 'gl_apaga_buffer' && !observe.done) { observe.done = true; pending = a[0]; }
  if (mutation === 'lost_use' && name === 'gl_usa' && uses++ % 2) return;
  if (mutation === 'unit_zero' && name === 'gl_u1i') return;
  for (const [type, i] of TYPES[name] || []) {
    const h = a[i];
    if (type === 'uniforme' && h <= 0) continue;
    if (!h) { if (DELETES.has(name)) note('E2', `frame ${frame} ${name}(0)`); continue; }
    const o = B.O[h];
    if (!o) note(DELETES.has(name) ? 'E2' : 'E1', `frame ${frame} ${name}: number ${h} was already released`);
    else if (o.tipo !== type) note('E1', `frame ${frame} ${name}: number ${h} belongs to ${o.tipo}, should be ${type} (reused after release)`);
  }
  switch (name) {
    case 'gl_usa': S.prog = a[0]; S.dirty.delete('prog'); break;
    case 'gl_liga_vao': S.vao = a[0]; S.dirty.delete('vao'); break;
    case 'gl_liga_alvo': if (a[0] === K.ALVO || a[0] === K.ALVO_ESCREVE) { S.write = a[1]; S.dirty.delete('write'); } if (a[0] === K.ALVO || a[0] === K.ALVO_LE) { S.le = a[1]; S.dirty.delete('le'); } break;
    case 'gl_alvo_tex': case 'gl_alvo_camada': { let m = S.attachments.get(S.write); if (!m) S.attachments.set(S.write, m = new Set()); m.add(a[1]); break; }
    case 'gl_apaga_alvo': S.attachments.delete(a[0]); break;
    case 'gl_apaga_tex': for (const m of S.attachments.values()) m.delete(a[0]); for (const x of S.units.values()) for (const [k, t] of x) if (t === a[0]) x.set(k, 0); break;
    case 'gl_janela': S.viewport = 'game'; S.dirty.delete('viewport'); break;
    case 'gl_liga_tex': unitAt(a[0]).set(a[1], a[2]); break;
    case 'gl_u1i': case 'gl_u1f': case 'gl_u4f': case 'gl_um4': case 'gl_uv4': {
      if (a[0] <= 0) break;
      const o = B.O[a[0]]; if (!o || o.tipo !== 'uniforme') break;
      if (S.prog === OUTSIDE) note('E3', `frame ${frame} ${name}(${o.nome}): the bound program is the page's`);
      else if (o.p !== S.prog) note('E7', `frame ${frame} ${name}(${o.nome}): the location belongs to program ${o.p}, the bound one is ${S.prog}`);
      if (name === 'gl_u1i') { let m = S.uniformValues.get(o.p); if (!m) S.uniformValues.set(o.p, m = new Map()); m.set(o.nome, a[1]); }
      break;
    }
    case 'gl_aperta_camada': if (CONFIG.aperta) compressed(a[0], a[1]); break;
    case 'gl_aperta_foto': if (CONFIG.aperta) compressed(a[0], -1); break;
    case 'gl_aperta_ceu': unitAt(0).set(K.T2, a[0]); if (S.le !== S.write) swap('le', S.write); if (mutation === 'sky_without_program') swap('prog', OUTSIDE); break;
    case 'gl_elementos': case 'gl_elementos_curtos': { const t = name === 'gl_elementos' ? 4 : 2, off = a[1] + (mutation === 'misalign' ? 1 : 0); if (off % t) note('E8', `frame ${frame} ${name}: starts at byte ${off}, index of ${t}`); draw(name); break; }
    case 'gl_varios': case 'gl_varios_curtos': {
      const t = name === 'gl_varios' ? 4 : 2, v = new Int32Array(B.e.memory.buffer, a[0] >>> 0, a[1] >>> 0);
      if (a[1] % 2) note('E8', `frame ${frame} ${name}: ${a[1]} numbers, not pairs`);
      for (let i = 0; i + 1 < v.length; i += 2) if ((v[i] + (mutation === 'misalign' ? 1 : 0)) % t || v[i + 1] < 0) { note('E8', `frame ${frame} ${name}: stretch at byte ${v[i]} with ${v[i + 1]} indices, index of ${t}`); break; }
      draw(name); break;
    }
    case 'gl_atributo': { const [i, n, type, , stride0, off] = a, stride = stride0 + (mutation === 'crooked_stride' ? 1 : 0), b = BYTES[type];
      if (!b || off % b || stride % b || stride > 255 || stride < 0 || i > 15 || n < 1 || n > 4) note('E9', `frame ${frame} gl_atributo(location ${i}, ${n} of 0x${type.toString(16)}, stride ${stride}, starts ${off})`); break; }
    case 'foto_subiu': if (CONFIG.aperta) compressed(a[1], -1); else unitAt(0).set(K.T2, a[1]); break;
    case 'gl_pontos': case 'gl_limpa': draw(name); break;
  }
}

const t0 = Date.now();
B = await banca({ ...CONFIG, olho: (n, a, b) => { B = b; observe(n, a); } });
if (mutation === 'double_release') { const t = B.tira; B.tira = i => { const o = t(i); if (i) B.livre.push(i); return o; }; }
const stride = B.quadro; B.quadro = (...x) => { frame++; return stride(...x); };
const q = roteiro(B, { dobra: CONFIG.celular === 1 });
void call;

const results = [];
const CLAIMS = {
  E1: 'no object number is used after release, nor as an object of another type',
  E2: 'no object is released twice',
  E3: 'what the page changes on the GPU (program, VAO, target, viewport) is bound again by the game before each draw and each uniform',
  E4: 'no texture unit gets samplers of different types in the same draw, and none goes past 31',
  E5: 'each sampler the program reads has, on its unit, a live texture of the right type',
  E6: 'no draw reads the texture it is writing to',
  E7: 'each uniform is set with its own program bound',
  E8: 'every indexed draw starts at a multiple of the index size, and gl_varios gets pairs',
  E9: 'every attribute has offset and stride in multiples of the type size, stride up to 255, location up to 15',
  E10: 'no program reads an integer vertex input (the bridge only has vertexAttribPointer)',
};
for (const id of Object.keys(CLAIMS)) {
  const l = failures[id], found = l.length ? 'REFUTED' : 'PROVED';
  const v = found === 'PROVED' ? 'TESTED' : 'REFUTED';
  results.push({ id, expected: EXPECTED[id], found });
  console.log(`${v} ${id} ${CLAIMS[id]} (${which}${mutation ? ', --muta=' + mutation : ''}, ${q} frames)`);
  for (const d of [...new Set(l)].slice(0, 8)) console.log('   ', d);
}
console.log(`    ${B.programas.size} programs, ${B.O.length} numbers, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(results.filter(r => !mutation || r.id === MUTATIONS[mutation]).every(r => r.expected === r.found) ? 0 : 1);
