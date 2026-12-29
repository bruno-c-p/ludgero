import { acha } from '../gerador/acha.mjs';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { aperta } from '../aperta.mjs';
const ROOT = path.resolve(new URL('../../game', import.meta.url).pathname), OUT_FILE = path.join(ROOT, 'blood', 'pecinhas.bin');
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', css: 'text/css' };
const G = {
  'chars.js': [['let hats; function mkHats() {', 'let hats; window.CHAPEUS = () => { hats || mkHats(); return hats; }; function mkHats() {']],
  'vida_praca.js': [['cena.add(m); return m;', 'cena.add(m); window.LOUCA = m; return m;']],
  'drone.js': [['  M = { g: g.build()', '  M = window.DRONE = { g: g.build()']],
};
const S = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = acha(u); if (!f) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); const g = u.startsWith('/js/') && G[u.slice(4)]; if (g) { let t = b.toString(); for (const [a, c] of g) { if (!t.includes(a)) throw Error(`${u}: could not find "${a}"`); t = t.replace(a, () => c); } b = t; } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }).listen(0, '127.0.0.1');
await new Promise(r => S.on('listening', r)); const playwright = createRequire('/usr/lib/node_modules/')('playwright'), browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 600))); await page.goto(`http://127.0.0.1:${S.address().port}/?test`); await page.waitForFunction('window.READY', null, { timeout: 200000 });
const L = await page.evaluate(async () => {
  const { THREE } = await import('/js/core.js'), { mkArma: makeGun } = await import('/js/player.js'), out = [];
  const extract = (name, g, m = new THREE.Matrix4(), color) => { const a = g.attributes, p = [], n = [], c = [], v = new THREE.Vector3(), N = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < a.position.count; i++) { p.push(...v.fromBufferAttribute(a.position, i).applyMatrix4(m).toArray()); n.push(...v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize().toArray()); c.push(...(color || [a.color.getX(i), a.color.getY(i), a.color.getZ(i)])); } out.push({ nome: name, p, n, c, i: g.index ? [...g.index.array] : p.filter((_, i) => i % 3 === 0).map((_, i) => i) }); };
  const h = window.CHAPEUS(); for (const k of ['bone', 'palha', 'quepe', 'noel', 'escuros', 'oculos']) extract(k, h[k]);
  const d = window.DRONE; for (const k of ['g', 'pa', 'disco', 'luz', 'ctl']) extract('drone_' + k, d[k]);
  const gun = makeGun({ bone: () => ({ add() {} }) }); for (const o of gun.children) { o.updateMatrix(); extract('arma', o.geometry, o.matrix, [.0091, .0091, .0103]); }
  { const bead = new THREE.SphereGeometry(.0034, 8, 6), wood = [.0685, .0176, .0060], put = (x, y, z = 0) => extract('terco', bead, new THREE.Matrix4().makeTranslation(x, y, z), wood); for (let i = 0; i < 33; i++) { const t = (i + .5) / 33, a = t * 2 * Math.PI; put(Math.sin(a) * .017 * Math.sqrt(1 - Math.abs(Math.cos(a)) * .3), -.055 + Math.cos(a) * .055, Math.sin(a * 3) * .001); } for (let i = 0; i < 4; i++) put(0, -.116 - i * .008); for (const [w, h, y] of [[.004, .030, -.161], [.018, .004, -.155]]) extract('terco', new THREE.BoxGeometry(w, h, .0025), new THREE.Matrix4().makeTranslation(0, y, 0), [.485, .503, .527]); }
  { const g = new THREE.BoxGeometry(.012, .145, .07), color = [.0075, .0080, .0103], V = (x, y, z) => new THREE.Vector3(x, y, z); extract('fone_foto', g, new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)), color); extract('fone_mao', g, new THREE.Matrix4().makeBasis(V(0, .80, -.60), V(0, .60, .80), V(1, 0, 0)), color); extract('fone_orelha', g, new THREE.Matrix4(), color); }
  { const m = window.LOUCA; extract('louca', m.geometry); }
  const cap = new THREE.CapsuleGeometry(.05, .3, 6, 14).rotateZ(Math.PI / 2), M = (x, y) => new THREE.Matrix4().makeTranslation(x, y, -.1); extract('sirene_v', cap, M(.21, .05), [1, .06, .06]); extract('sirene_a', cap, M(-.21, .05), [.1, .06, 1]); extract('suporte', new THREE.BoxGeometry(.92, .02, .13), M(0, 0), [.02, .02, .022]); for (const x of [-.4, .4]) extract('suporte', new THREE.BoxGeometry(.03, .05, .1), M(x, -.03), [.02, .02, .022]);
  return out;
});
await browser.close(); S.close();
const TYPE = { bone: 25, sirene_v: 20, sirene_a: 20, drone_luz: 20 }, FINISH = { arma: [.35, .7, 0], terco: [.35, .1, 0], fone_foto: [.25, 0, 0], fone_mao: [.25, 0, 0], fone_orelha: [.25, 0, 0], louca: [.18, 0, 0], escuros: [.15, 0, .8], oculos: [.3, .2, 0], sirene_v: [.2, 0, 1], sirene_a: [.2, 0, 1], drone_g: [.42, .05, 0], drone_pa: [.42, .05, 0], drone_ctl: [.42, .05, 0] };
const s8 = x => Math.max(-127, Math.min(127, Math.round(x * 127))) & 255, c8 = x => Math.round(Math.max(0, Math.min(1, x)) * 255), parts = [], P = [], I = []; let nv = 0;
for (const m of L) {
  const last = parts[parts.length - 1], f = FINISH[m.nome] || [.85, 0, 0], b = Buffer.alloc(m.p.length / 3 * 28);
  for (let i = 0; i < m.p.length / 3; i++) { for (let k = 0; k < 3; k++) b.writeFloatLE(m.p[i * 3 + k], i * 28 + k * 4); b.writeUInt32LE((s8(m.n[i * 3]) | s8(m.n[i * 3 + 1]) << 8 | s8(m.n[i * 3 + 2]) << 16 | (TYPE[m.nome] || 23) << 24) >>> 0, i * 28 + 12); b.writeUInt32LE((c8(Math.sqrt(m.c[i * 3])) | c8(Math.sqrt(m.c[i * 3 + 1])) << 8 | c8(Math.sqrt(m.c[i * 3 + 2])) << 16 | 0xFF000000) >>> 0, i * 28 + 16); b.writeUInt32LE((c8(f[0]) | c8(f[1]) << 8 | c8(f[2]) << 16) >>> 0, i * 28 + 24); }
  if (last?.nome === m.nome) last.n += m.i.length; else parts.push({ nome: m.nome, ini: I.length, n: m.i.length }); for (const i of m.i) I.push(i + nv); P.push(b); nv += m.p.length / 3;
}
const header = Buffer.from(JSON.stringify({ nv, ni: I.length, partes: parts })), H = Buffer.alloc(4); H.writeUInt32LE(header.length); const raw = Buffer.concat([...P, Buffer.from(Uint32Array.from(I).buffer)]), z = aperta(raw, [[0, nv, 7, 4], [nv * 28, I.length / 3, 3, 4]]);
fs.writeFileSync(OUT_FILE, Buffer.concat([H, header, z])); console.log(nv, 'vertices', I.length / 3, 'triangles', (fs.statSync(OUT_FILE).size / 1024).toFixed(0), 'KB', parts.map(p => p.nome + ':' + p.n / 3).join(' '));
