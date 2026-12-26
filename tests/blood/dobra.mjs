// Quadro dobrado (?dobra, no celular): desligado por padrão; ligado, um quadro sim e outro não só move a imagem, e ela bate com a pintura do mesmo instante.
// Uso: node tests/blood/dobra.mjs
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const diz = (certo, nome, nota = '') => { console.log(certo ? 'ok' : 'RUIM', nome, nota); if (!certo) ruins++; };
for (const liga of ['', '&dobra']) {
  const p = await (await b.newContext({ viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true })).newPage(), erros = [];
  p.on('pageerror', x => erros.push(String(x))); p.on('console', m => m.type() === 'error' && /programa/.test(m.text()) && erros.push(m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo&q=1${liga}`);
  const r = await p.evaluate(async () => {
    const dorme = t => new Promise(r => setTimeout(r, t)); while (!window.T?.jogo) await dorme(50);
    const T = window.T, gl = T.gl, j = T.jogo; let pinta = false; window.PARADO = 1;
    for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) { const v = gl[k].bind(gl); gl[k] = (...a) => { if (pinta || k === 'drawArrays' && a[2] <= 6) v(...a); }; } // as contas de luz do céu saem em triângulo solto e ficam
    const m = gl.getExtension('WEBGL_multi_draw'); if (m) { const v = m.multiDrawElementsWEBGL.bind(m); m.multiDrawElementsWEBGL = (...a) => { if (pinta) v(...a); }; }
    while (T.n(0) !== 1) { T.quadro(.03); await dorme(2); }
    const passo = () => { T.e.jogo_anda(j, 0, 1); T.e.jogo_olha(j, .004, 0); T.quadro(1 / 60); };
    T.e.jogo_vai(j, 29.5, -70.3, -2.29, 15); do { T.quadro(.03); await dorme(2); } while (T.n(0) !== 1); for (let i = 0; i < 60; i++) { passo(); if (i % 10 === 0) await dorme(1); }
    let movidos = 0; for (let i = 0; i < 40; i++) { passo(); if (T.n(2) === 0) movidos++; }
    const foto = () => { const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    const fora = (a, c) => { let n = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3 && Math.abs(a[i] - c[i]) > 24) n++; return 100 * n / (a.length * .75); };
    // um quadro inteiro, o que só move e, no mesmo instante, a pintura certa; sem pausa, que o navegador limpa a tela
    pinta = true; T.quadro(-1); if (T.n(2) === 0) T.quadro(-1); const antes = foto(); passo(); const moveu = T.n(2) === 0, movido = foto(); T.quadro(-1); const certo = foto();
    // giro depressa demais pinta inteiro
    T.e.jogo_olha(j, .3, 0); T.quadro(1 / 60); const giro = T.n(2);
    return { movidos, moveu, movido: fora(movido, certo), parado: fora(antes, certo), giro };
  }).catch(x => ({ erro: String(x) }));
  if (r.erro || erros.length) diz(false, liga ? 'ligada' : 'desligada', r.erro || erros.join(' '));
  else if (!liga) diz(r.movidos === 0, 'desligada por padrão', r.movidos + ' de 40 só movidos');
  else {
    diz(r.movidos >= 15 && r.movidos <= 25, 'um quadro sim e outro não', r.movidos + ' de 40 só movidos');
    diz(r.moveu && r.movido < 10 && r.movido < r.parado * .8, 'a imagem movida bate com a certa', `${r.movido.toFixed(2)}% fora; sem mover, ${r.parado.toFixed(2)}%`);
    diz(r.giro > 0, 'giro depressa pinta inteiro');
  }
  await p.close();
}
await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
