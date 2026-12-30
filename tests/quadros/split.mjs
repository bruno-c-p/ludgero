// Splits a frame into simulation, JavaScript, the calls sent to the GPU, and the wait for the GPU, on the settings of a weak laptop:
//   node tests/quadros/split.mjs [--browser=firefox|chromium] [--slow=3] [--no-multidraw] [--rounds=3] [--frames=24] [--only=square] [--sets='{"a":{},"b":{"weight":4}}']
//   node tests/quadros/split.mjs --parts [--browser=...]   what each part of the picture costs the GPU, with the game's own ?custo, about 3 minutes
// --query="&light=0" opens Leve as it was before it had its own drawing, --photos=folder saves each scene and --window=1280x720 changes the size of the page.
// Firefox has no WEBGL_multi_draw, so each piece of a mesh is one call there. --no-multidraw gives Chromium the same handicap. --slow divides the speed of Chromium's page, not of its GPU process.
import fs from 'fs'; import http from 'http'; import { createRequire } from 'module'; import os from 'os'; import path from 'path'; import { parseArgs } from 'util';
// --profile=friend is the weak laptop as its owner set it, computer is a computer with the default options and phone is a mid-range phone. --sets=knobs measures one thing at a time.
const { values: o } = parseArgs({ options: { browser: { type: 'string', default: 'firefox' }, slow: { type: 'string', default: '1' }, 'no-multidraw': { type: 'boolean' }, parts: { type: 'boolean' }, profile: { type: 'string', default: 'friend' }, query: { type: 'string', default: '' }, rounds: { type: 'string', default: '3' }, frames: { type: 'string', default: '24' }, only: { type: 'string', default: '' }, photos: { type: 'string' }, window: { type: 'string', default: '1920x950' }, hour: { type: 'string', default: '15' }, json: { type: 'string' }, sets: { type: 'string', default: '{"weight 1":{},"weight 2":{"weight":2},"weight 4":{"weight":4}}' } } });
const playwright = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const SCENES = [['busy street', 29.5, -70.3, -2.29, +o.hour], ['square', 41, -28, 1.4, +o.hour], ['driving fast', 5.86, -102.46, -2.28, +o.hour, true]].filter(s => s[0].includes(o.only));
// The player's own settings: Leve, 50%, short and low shadows, every effect off.
const PROFILES = { friend: { opt: { q: 0, esc: 50, sombra: 0, longe: 0, sem: 31, limite: 30 }, weight: 1, scale: .5 }, computer: { opt: {}, weight: 1, scale: .75 }, phone: { opt: {}, weight: 2, scale: 1, query: '&toque', page: { viewport: { width: 915, height: 412 }, deviceScaleFactor: 2.6, hasTouch: true, isMobile: true } } }, profile = PROFILES[o.profile];
const { COMPUTER_STEPS, PHONE_STEPS } = await import('../../game/blood/resolution.js'), STEPS = o.profile === 'phone' ? PHONE_STEPS : COMPUTER_STEPS;
const KNOBS = {
  'as chosen': {}, ...Object.fromEntries(STEPS.slice(1).map((s, i) => [`step ${i + 1}`, { weight: s.weight, by: s.scale, off: s.off, quality: Math.min(s.quality, profile.opt.q ?? 1) }])),
  'resolution 85%': { by: .85 }, 'resolution 72%': { by: .72 }, 'shadow map 1024': { shadow: [1024, 2] }, 'shadows to 120 m': { shadow: [0, 0] }, 'simple meshes': { weight: 4 }, 'plants near 56 m': { knobs: { 0: 9, 1: 56 } }, 'street surface': { knobs: { 3: .44, 4: .4, 5: .45, 6: .6 } },
  'no bloom': { off: 1 }, 'no corner shadows': { off: 2 }, 'no light in the air': { off: 4 }, 'no motion blur': { off: 8 }, 'fewer cars and people': { quality: 0 },
}, sets = o.sets === 'knobs' ? KNOBS : JSON.parse(o.sets);

// The car follows a straight street at 20 m/s whatever is in front of it, so every run sees the same thing.
const inPage = async ([SCENES, sets, rounds, frames, photos, base]) => {
  await T.pronto();
  const { e, gl, jogo } = T, px = new Uint8Array(4), finish = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, rest = () => new Promise(r => setTimeout(r));
  const paint = () => { if (at >= 0) { const [x, z, yaw] = line; e.jogo_poe(jogo, x + Math.sin(yaw) * 20 * DT * at, z + Math.cos(yaw) * 20 * DT * at, yaw); e.jogo_empurra(jogo, 0, 20); at = (at + 1) % 90; } T.quadro(DT); };
  const DRAWS = ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced'], VOID = Object.getOwnPropertyNames(WebGL2RenderingContext.prototype).filter(k => /^(draw|uniform|bind|vertexAttrib|enable|disable|useProgram|activeTexture|bufferData|bufferSubData|copyBuffer|clear|viewport|depth|blend|polygon|cullFace|framebuffer|tex|blit|invalidate|flush)/.test(k));
  const multi = gl.getExtension('WEBGL_multi_draw'), swap = make => { const own = VOID.filter(k => typeof gl[k] === 'function').map(k => [k, Object.hasOwn(gl, k), gl[k]]); for (const [k, , f] of own) gl[k] = make(k, f); const m = multi?.multiDrawElementsWEBGL; if (multi) multi.multiDrawElementsWEBGL = make('multi', m.bind(multi)); return () => { for (const [k, had, f] of own) if (had) gl[k] = f; else delete gl[k]; if (multi) delete multi.multiDrawElementsWEBGL; }; };
  let again = () => { }; const settle = async () => { for (let i = 0; i < 1200 && (i < 30 || T.n(0) !== 1); i++) { paint(); if (i % 4 === 0) { finish(); await rest(); } } for (let i = 0; i < 40; i++) { paint(); if (i % 8 === 0) { finish(); await rest(); } } if (T.n(0) !== 1) throw new Error('the city did not get ready'); }; let at = -1, line = null; const speed = () => e.jogo_veiculo(jogo, 0, 5); const DT = 1 / 30, median = l => l.sort((a, b) => a - b)[l.length >> 1], out = {}, use = async s => {
    e.jogo_peso(jogo, s.weight || base.weight); for (let k = 0; k < 16; k++) e.jogo_botao(jogo, k, s.knobs?.[k] ?? 0); e.jogo_escala(jogo, s.scale || base.scale * (s.by || 1));
    const shadow = `${s.shadow || base.shadow}`, q = s.quality ?? base.quality; if (shadow !== use.shadow) e.jogo_sombra(jogo, ...(s.shadow || base.shadow)); use.shadow = shadow; e.jogo_sem_efeitos(jogo, base.off | (s.off || 0)); if ((s.spots || 0) !== (use.spots ?? base.spots)) e.jogo_simple_shadows(jogo, s.spots || 0); use.spots = s.spots || 0;
    e.jogo_qualidade(jogo, q); if (q !== (use.quality ?? q)) await again(); use.quality = q;
  };
  // Milliseconds of one frame. `sent` ends when the calls are handed over, `total` when the GPU has finished them.
  const time = n => { finish(); const a = performance.now(); let sent = 0; for (let i = 0; i < n; i++) { const t = performance.now(); paint(); sent += performance.now() - t; finish(); } return { sent: sent / n, total: (performance.now() - a) / n }; };
  for (const [name, x, z, yaw, hour, drives] of SCENES) {
    if (drives) { e.jogo_vai(jogo, T.n(11) + 1.5, T.n(12), 0, hour); for (let i = 0; i < 40; i++) { paint(); await rest(); } e.jogo_tecla(jogo, 6, 1); e.jogo_tecla(jogo, 6, 0); for (let i = 0; i < 600 && T.n(7); i++) paint(); if (T.n(7)) throw new Error('the player did not get in the car'); } else e.jogo_vai(jogo, x, z, yaw, hour);
    again = drives ? () => { } : async () => { for (const at of [[900, 900], [x, z]]) { e.jogo_vai(jogo, ...at, yaw, hour); await settle(); } }; line = [x, z, yaw]; const place = () => { if (drives) at = 0; }; place();
    await use(Object.values(sets)[0]); await settle();
    const r = out[name] = Object.fromEntries(Object.keys(sets).map(k => [k, { sent: [], total: [], pairs: [] }]));
    // Each set runs next to the first one, and they take turns going first, so a cold GPU or a busy machine weighs on both alike. `saves` is the % of the frame.
    const first = Object.keys(sets)[0], run = async k => { await use(sets[k]); place(); for (let i = 0; i < 12; i++) paint(); if (drives && speed() < 5) throw new Error(`the car stopped: ${speed()}`); const m = time(frames); r[k].sent.push(m.sent); r[k].total.push(m.total); await rest(); return m.total; };
    for (const k of Object.keys(sets).slice(1)) for (let round = 0; round < rounds; round++) { let a, b; if (round % 2) { b = await run(k); a = await run(first); } else { a = await run(first); b = await run(k); } r[k].pairs.push([a, b]); }
    if (Object.keys(sets).length === 1) for (let round = 0; round < rounds; round++) await run(first);
    for (const [k, s] of Object.entries(sets)) {
      const c = r[k]; await use(s); place(); for (let i = 0; i < 20; i++) paint();
      let draws = 0, calls = 0, tris = 0; const back = swap((n, f) => (...a) => { calls++; if (n === 'multi') { draws++; for (const q of a[1].subarray(0, a[6])) tris += q / 3; } else if (DRAWS.includes(n)) { draws++; tris += (n === 'drawArrays' || n === 'drawArraysInstanced' ? a[2] : a[1]) / 3 * (n === 'drawElementsInstanced' ? a[4] : n === 'drawArraysInstanced' ? a[3] : 1); } return f.apply(gl, a); });
      for (let i = 0; i < 12; i++) paint(); back(); Object.assign(c, { draws: Math.round(draws / 12), calls: Math.round(calls / 12), ktris: Math.round(tris / 12000), counted: T.n(1), cars: T.n(14), people: T.n(18), speed: drives ? Math.round(speed()) : 0 }); if (c.draws < 50) throw new Error(`${name}, ${k}: only ${c.draws} draws, the city was not there`);
      // Another program on the machine only ever adds time, so the quick quarter of the runs says what the frame costs.
      const quick = l => l.sort((a, b) => a - b)[l.length >> 2], [a, b] = [0, 1].map(i => quick(c.pairs.map(p => p[i]))); if (c.pairs.length) Object.assign(c, { from: +a.toFixed(2), to: +b.toFixed(2), saves: +((1 - b / a) * 100).toFixed(1), better: `${c.pairs.filter(p => p[1] < p[0]).length} of ${c.pairs.length}` });
      if (photos) { for (let i = 0; i < 30; i++) paint(); c.photo = gl.canvas.toDataURL('image/png'); }
      c.spread = [Math.min(...c.total), Math.max(...c.total)].map(v => +v.toFixed(1)); c.sent = +median(c.sent).toFixed(1); c.total = +median(c.total).toFixed(1);
    }
    at = -1; if (drives) { e.jogo_tecla(jogo, 6, 1); e.jogo_tecla(jogo, 6, 0); }
  }
  // With the GPU calls doing nothing, what is left is the game and the bridge. It breaks the picture, so it comes last.
  const [, x, z, yaw, hour] = SCENES[0], split = {}; e.jogo_vai(jogo, x, z, yaw, hour); await use(Object.values(sets)[0]); await settle();
  finish(); const n = 40; let t = performance.now(); for (let i = 0; i < n; i++) e.jogo_simula(jogo, DT); split.simulation = (performance.now() - t) / n;
  swap(() => () => { }); t = performance.now(); for (let i = 0; i < n; i++) paint(); split.noGpuCalls = (performance.now() - t) / n;
  return { gpu: window.PLACA(), canvas: `${gl.canvas.width}×${gl.canvas.height}`, multi: !!multi, extensions: gl.getSupportedExtensions(), split, out };
};
const slow = +o.slow, b = await playwright[o.browser].launch(o.browser === 'chromium' ? { channel: 'chromium' } : {}), load = () => os.loadavg()[0].toFixed(1), from = load(), errors = [];
try {
  const p = await b.newPage(profile.page || { viewport: { width: +o.window.split('x')[0], height: +o.window.split('x')[1] } }); p.setDefaultTimeout(240e3); p.on('pageerror', x => errors.push(String(x).slice(0, 300))); const said = []; p.on('console', m => said.push(`${m.type()}: ${m.text()}`.slice(0, 400)));
  await p.addInitScript(([opt, none]) => { localStorage.gtasl_opt = JSON.stringify(opt); if (none) { const x = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); }; } }, [profile.opt, o['no-multidraw']]);
  await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?${o.parts ? 'custo' : 'teste'}&mudo${profile.query || ''}${o.query}`);
  if (o.parts) { const T = await (await p.waitForFunction(() => window.CUSTO_, null, { polling: 500, timeout: 600e3 })).jsonValue(); console.log(`${o.browser} ${b.version()} · ${os.cpus()[0].model} · canvas ${T.pontos} · ${await p.evaluate(() => window.PLACA())} · load ${from} to ${load()}`); for (const l of T.T) console.log(l.join(' | ')); process.exitCode = errors.length ? 1 : 0; } else {
  await p.waitForFunction('!!window.T?.jogo', null, { polling: 100, timeout: 90e3 }).catch(async x => { const state = await Promise.race([p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return { text: document.body.innerText.slice(0, 300), T: !!window.T, webgl2: !!g, isolated: crossOriginIsolated }; }), new Promise(r => setTimeout(r, 10e3, 'the page does not answer'))]); throw new Error(`the game did not open in 90 s: ${JSON.stringify({ state, errors, said: said.slice(-12) }, null, 1)}`, { cause: x }); });
  if (slow > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  const r = await p.evaluate(inPage, [SCENES, sets, +o.rounds, +o.frames, !!o.photos, { weight: profile.weight, scale: profile.scale, quality: profile.opt.q ?? 1, off: profile.opt.sem || 0, spots: +o.query.includes('ultra=1'), shadow: [profile.opt.sombra === 0 ? 1024 : 0, profile.opt.longe ?? 2] }]);
  if (o.photos) { fs.mkdirSync(o.photos, { recursive: true }); for (const [scene, s] of Object.entries(r.out)) for (const [set, c] of Object.entries(s)) { fs.writeFileSync(path.join(o.photos, `${scene}-${set}.png`.replaceAll(' ', '-')), Buffer.from(c.photo.split(',')[1], 'base64')); delete c.photo; } }
  console.log(`${o.browser} ${b.version()} · ${os.cpus()[0].model} · page ${slow}x slower · ${r.gpu} · ${r.canvas} · multi-draw ${r.multi ? 'yes' : 'NO'} · provoking vertex ${r.extensions.includes('WEBGL_provoking_vertex') ? 'yes' : 'NO'} · load ${from} to ${load()} of ${os.cpus().length} cores`);
  console.log(`simulation ${r.split.simulation.toFixed(1)} ms · whole frame without GPU calls ${r.split.noGpuCalls.toFixed(1)} ms`);
  console.table(Object.entries(r.out).flatMap(([scene, s]) => Object.entries(s).map(([set, { spread, ...c }]) => ({ scene, set, ...c, range: spread.join(' to ') }))));
  if (o.json) { fs.mkdirSync(path.dirname(o.json), { recursive: true }); fs.writeFileSync(o.json, JSON.stringify({ ...r, load: [from, load()], errors, slow }, null, 1)); }
  if (errors.length) { console.log('ERRORS', errors); process.exitCode = 1; }
  }
} finally { await b.close(); srv.close(); }
