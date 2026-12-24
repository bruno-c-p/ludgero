// tests/webgpu.mjs: abre o jogo no WebGL, guarda o código de todos os programas que ele monta e passa cada um pelo tradutor do WebGPU (js/webgpu/traduz.js) e pelo validador do naga.
// Não precisa de placa com WebGPU. Rode sempre que mexer em material ou programa: um só que não passa derruba o jogo no Chrome do Mac, que volta para o WebGL.
// uso: node tests/webgpu.mjs [endereços]    ex.: node tests/webgpu.mjs "q=1" "q=2&junta=0"    Sem nada: Médio, Alto, Médio sem junção, e celular no Leve e no Médio.
// Sai com erro se algum programa não passar. PASTA=/tmp/x guarda ali o código dos que falharam. RAIZ=pasta confere outra cópia do jogo.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(process.env.RAIZ || path.join(AQUI, '../game')), VER = process.argv.length > 2 ? process.argv.slice(2) : ['q=1&tapa=1', 'q=2', 'q=1&junta=0', 'q=0&toque', 'q=1&toque&previa=1&tapa=1'];
let pw; for (const r of [AQUI + '/x.js', '/opt/x.js', process.execPath]) try { pw = createRequire(r)('playwright'); break; } catch { } if (!pw) throw Error('falta o Playwright para Node');
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const N = await import(pathToFileURL(RAIZ + '/js/webgpu/naga.js')), { monta } = await import(pathToFileURL(RAIZ + '/js/webgpu/traduz.js')); N.initSync({ module: fs.readFileSync(RAIZ + '/js/webgpu/naga_bg.wasm') });
// O naga aceita endereço de componente de vetor (&cor.w, que vem de f(cor.a) com f(inout float)), mas o Chrome não
const COMPONENTE = /&\(?\w+(?:\.\w+|\[[^\]]*\])*\)?\.[xyzwrgba]\b/;
// roda na página antes de tudo: anota os dois estágios de cada programa ligado
const anota = () => { const P = WebGL2RenderingContext.prototype, V = window.PROGRAMAS = new Map(), S = new WeakMap(), A = new WeakMap(), B = new WeakMap(), f = (n, g) => { const o = P[n]; P[n] = function (...a) { g(...a); return o.apply(this, a); }; };
  f('shaderSource', (s, t) => S.set(s, t)); f('attachShader', (p, s) => { A.get(p)?.push(S.get(s)) || A.set(p, [S.get(s)]); }); f('bindAttribLocation', (p, i, n) => { (B.get(p) || B.set(p, {}).get(p))[n] = i; });
  f('linkProgram', p => { const l = A.get(p); if (l?.length === 2) V.set(l.join('\0'), [...l, B.get(p) || {}]); }); };
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), vistos = new Map(); let ruins = 0;
for (const v of VER) {
  const g = await b.newPage({ viewport: { width: 160, height: 90 } }); await g.addInitScript(anota); await g.goto(`http://127.0.0.1:${srv.address().port}/index.html?test=1&${v}`); await g.waitForFunction('window.READY', null, { timeout: 400000 });
  // a folha numa passada só (?medir e ?teste) é outro programa: monta também
  await g.evaluate(() => { T.shot(); if (T.PREVIA) { T.PREVIA.troca(!T.PREVIA.liga); T.shot(); } }); const L = await g.evaluate(() => [...window.PROGRAMAS.values()]); await g.close(); let novos = 0, mal = 0;
  for (const [vs, fs_, presos] of L) {
    const k = vs + '\0' + fs_; if (vistos.has(k)) continue; novos++; vistos.set(k, 1); const nome = (/#define SHADER_NAME (.*)/.exec(fs_) || [, '?'])[1];
    try { monta(vs.includes('gl_Position') ? vs : fs_, vs.includes('gl_Position') ? fs_ : vs, presos).glsl.forEach((t, i) => { const m = N.parseGlsl(t, { stage: i ? 'fragment' : 'vertex' }), info = N.validate(m); const w = N.writeWgsl(m, info); info.free(); m.free(); const r = COMPONENTE.exec(w); if (r) throw Error(`passa um componente de vetor para parâmetro inout ou out, e o Chrome recusa: ${w.slice(w.lastIndexOf('\n', r.index) + 1, w.indexOf('\n', r.index)).trim()}`); }); }
    catch (e) { mal++; const m = String(e.message || e); console.log(`FALHA ${v} ${nome}: ${m.slice(0, 700)}`); if (process.env.PASTA) { fs.mkdirSync(process.env.PASTA, { recursive: true }); fs.writeFileSync(`${process.env.PASTA}/${ruins + mal}.glsl`, vs + '\n//////// fragmento\n' + fs_); } }
  }
  ruins += mal; console.log(`${v}: ${L.length} programas, ${novos} novos, ${mal} com erro`);
}
await b.close(); srv.close(); console.log(ruins ? `${ruins} programas não passam no WebGPU` : `todos os ${vistos.size} programas passam no WebGPU`); process.exit(ruins ? 1 : 0);
