// Quadro dobrado, no celular (?dobra trava ligado): um quadro sim e outro não só move a imagem, e ela bate com a pintura do mesmo instante.
// Sem ?dobra é o jogo que decide (ritmo, em comando.js): só fica no aparelho que não segura 60 quadros por segundo e em que o intervalo cai de verdade.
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
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const diz = (certo, nome, nota = '') => { console.log(certo ? 'ok' : 'RUIM', nome, nota); if (!certo) ruins++; };
for (const liga of ['', '&dobra', '&dobra&fraco']) {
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
    const foto = () => { const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    const fora = (a, c) => { let n = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3 && Math.abs(a[i] - c[i]) > 24) n++; return 100 * n / (a.length * .75); };
    // carro que passa rente pede quadro inteiro e enche a tela, e o trânsito é sorteado: vale a primeira boa de três
    let movidos = 0, moveu = false, movido = 100, parado = 0;
    for (let k = 0; k < 3; k++) {
      T.e.jogo_vai(j, 29.5, -70.3, -2.29, 15); do { T.quadro(.03); await dorme(2); } while (T.n(0) !== 1); for (let i = 0; i < 60; i++) { passo(); if (i % 10 === 0) await dorme(1); }
      movidos = 0; for (let i = 0; i < 40; i++) { passo(); if (T.n(55) > 0) movidos++; }
      // um quadro inteiro, o que só move e, no mesmo instante, a pintura certa; sem pausa, que o navegador limpa a tela
      pinta = true; do passo(); while (T.n(55) > 0); const antes = foto(); passo(); moveu = T.n(55) > 0; const m = foto(); T.quadro(-1); const certo = foto(); pinta = false;
      movido = fora(m, certo); parado = fora(antes, certo);
      if (movidos >= 15 && moveu && movido < 10 && movido < parado * .8) break;
    }
    // com dois movidos para cada inteiro, o segundo também bate com a pintura certa
    T.e.jogo_dobra_vezes(j, 2); pinta = false; let dois = 0; for (let i = 0; i < 45; i++) { passo(); if (T.n(55) > 0) dois++; }
    pinta = true; let quais = 0, segundo = 100; for (let k = 0; k < 14 && quais < 2; k++) { do passo(); while (T.n(55) > 0); quais = 0; while (quais < 2) { passo(); if (!T.n(55)) break; quais++; } } if (quais === 2) { const a = foto(); T.quadro(-1); segundo = fora(a, foto()); } T.e.jogo_dobra_vezes(j, 1); passo();
    // o quadro que só move adianta as sombras do próximo, e o inteiro sai igual ao que faz tudo sozinho
    let adiantou = 0; for (let i = 0; i < 12; i++) { passo(); if (T.n(55) > 0 && T.n(2) > 0) adiantou++; } for (let i = 0; i < 40 && !T.n(55); i++) passo(); while (T.n(55) > 0) passo(); const com = foto(); T.quadro(-1); const adiantado = fora(com, foto());
    // giro depressa demais pinta inteiro
    T.e.jogo_olha(j, .3, 0); T.quadro(1 / 60); const giro = T.n(55) ? 0 : T.n(2);
    pinta = false; T.e.jogo_vai(j, 29.5, -70.3, -2.29, 15); do { T.quadro(.03); await dorme(2); } while (T.n(0) !== 1); for (let i = 0; i < 60; i++) passo();
    // com a placa ocupada o quadro depois do inteiro demora e o outro sai logo, e a metade movida não pode cair
    // carro que passa rente pede quadro inteiro, e o trânsito é sorteado: vale a melhor de três
    let tortos = 0; for (let k = 0; k < 3; k++) { let n = 0; for (let i = 0; i < 40; i++) { T.e.jogo_anda(j, 0, 1); T.quadro(T.n(55) ? .008 : .045); if (T.n(55) > 0) n++; } tortos = Math.max(tortos, n); }
    // dirigindo a 94 km/h na rodovia: a sombra do carro anda com ele, e o asfalto não fica mais mole num quadro que no outro
    T.e.jogo_anda(j, 0, 0); for (let k = 0; k < 3 && T.n(7); k++) {
      T.e.jogo_vai(j, T.n(11) + 1.5, T.n(12), 0, 15); for (let i = 0; i < 40 || T.n(0) !== 1; i++) { T.quadro(.03); await dorme(2); }
      T.e.jogo_carro(j); for (let i = 0; i < 400 && T.n(7); i++) { T.quadro(1 / 60); if (i % 10 === 0) await dorme(1); }
    }
    const no_carro = T.n(7) === 0; let m_ = 40; const roda = v => { m_ += v / 45; T.e.jogo_poe(j, 560.6 + .9973 * m_, -314.6 - .0733 * m_, 1.6442); T.quadro(1 / 45); };
    for (let i = 0; i < 90 || T.n(0) !== 1 && i < 900; i++) { m_ = 40; roda(0); await dorme(2); } T.e.jogo_tempo(j, 0, 15); for (let i = 0; i < 14; i++) roda(26); pinta = true;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, l = (p, i) => Math.abs(4 * p[i] - p[i - 4] - p[i + 4] - p[i - w * 4] - p[i + w * 4]); let sombra = 100, dirigindo = false, na = 0, nc = 0;
    for (let k = 0; k < 2; k++) {
      do roda(26); while (T.n(55) > 0); roda(26); if (!T.n(55)) continue; dirigindo = true; const a = foto(); T.quadro(-1); const c = foto(); let n = 0, conta = 0;
      for (let y = h * .2 | 0; y < h * .33; y++) for (let x = w * .42 | 0; x < w * .62; x++) { const i = (y * w + x) * 4; conta++; if (Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2])) > 24) n++; }
      sombra = Math.min(sombra, 100 * n / conta); for (let y = 2; y < h * .33; y++) for (let x = 2; x < w - 2; x++) { const i = (y * w + x) * 4 + 1; na += l(a, i); nc += l(c, i); }
    }
    // a 65 km/h são dois movidos, e o segundo não deixa poste em dobro nem risco atrás do carro. A 130 ele ficaria longe demais do pintado: ali é um só
    pinta = false; T.e.jogo_dobra_vezes(j, 2); const seguidos = v => { let mais = 0; for (let i = 0; i < 40; i++) { m_ += v / 57; T.e.jogo_poe(j, 560.6 + .9973 * m_, -314.6 - .0733 * m_, 1.6442); T.quadro(1 / 57); if (i > 5) mais = Math.max(mais, T.n(55)); } return mais; };
    const depressa = seguidos(36), devagar = seguidos(18); let correndo = 100, risco = 100; pinta = true;
    for (let k = 0, vistos = 0; k < 30 && vistos < 2; k++) {
      roda(26 * 45 / 65); if (T.n(55) !== 2) continue; vistos++; const a = foto(); T.quadro(-1); const c = foto(); correndo = Math.min(correndo, fora(a, c)); let n = 0, conta = 0;
      for (let y = h * .1 | 0; y < h * .3; y++) for (let x = w * .4 | 0; x < w * .62; x++) { const i = (y * w + x) * 4 + 1; conta++; if (Math.abs(a[i] - c[i]) > 24) n++; }
      risco = Math.min(risco, 100 * n / conta);
    }
    pinta = false; T.e.jogo_dobra_vezes(j, 1);
    return { depressa, devagar, correndo, risco, adiantou, adiantado, dois, segundo, no_carro, dirigindo, sombra, nitidez: na / nc, movidos, tortos, moveu, movido, parado, giro };
  }).catch(x => ({ erro: String(x) }));
  if (r.erro || erros.length) diz(false, liga ? 'ligada' : 'desligada', r.erro || erros.join(' '));
  else if (!liga) diz(r.movidos === 0, 'na página de teste, só com ?dobra', r.movidos + ' de 40 só movidos');
  else {
    if (/fraco/.test(liga)) console.log('na placa fraca, pelo caminho curto:');
    diz(r.movidos >= 15 && r.movidos <= 25, 'um quadro sim e outro não', r.movidos + ' de 40 só movidos');
    diz(r.tortos >= 12, 'também com um quadro longo e um curto', r.tortos + ' de 40 só movidos');
    diz(r.moveu && r.movido < 10 && r.movido < r.parado * .8, 'a imagem movida bate com a certa', `${r.movido.toFixed(2)}% fora; sem mover, ${r.parado.toFixed(2)}%`);
    diz(r.dois >= 24 && r.segundo < 12, 'no aparelho mais lento, dois movidos para cada inteiro', `${r.dois} de 45 só movidos, o segundo com ${r.segundo.toFixed(2)}% fora`);
    diz(r.adiantou >= (/fraco/.test(liga) ? 3 : 5) && r.adiantado < 4, 'o quadro movido adianta as sombras do próximo', `${r.adiantou} de 12, e o inteiro com ${r.adiantado.toFixed(2)}% fora`);
    diz(r.depressa === 1 && r.devagar === 2, 'a 130 km/h move um só, a 65 km/h dois', `${r.depressa} e ${r.devagar}`);
    diz(r.correndo < 10 && r.risco < 14, 'a 65 km/h o segundo movido não sai em dobro', `${r.correndo.toFixed(2)}% fora, e ${r.risco.toFixed(1)}% atrás do para-choque`);
    diz(r.giro > 0, 'giro depressa pinta inteiro');
    diz(r.no_carro && r.dirigindo && r.sombra < 14, 'a sombra do carro anda com ele', `${r.sombra.toFixed(1)}% fora atrás do para-choque${r.no_carro ? '' : ', não entrou no carro'}${r.dirigindo ? '' : ', o quadro saiu inteiro'}`);
    diz(r.nitidez > .9 && r.nitidez < 1.15, 'o asfalto fica tão nítido quanto no quadro inteiro', r.nitidez.toFixed(2));
  }
  await p.close();
}
// quem decide, com aparelhos de mentira: `inteiro` e `movido` são o tempo de cada quadro na placa e `tela` o passo da tela, em ms
{
  const p = await (await b.newContext({ viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true })).newPage();
  // esta placa simulada não pinta, e a tela anda a 30 por segundo com ou sem a ajuda: tem que experimentar e desistir
  await p.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {}; const g = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : g.call(this, n); }; const r = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => r(() => r(f)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?mudo&escala=.2`); await p.waitForFunction('window.READY', null, { timeout: 90000, polling: 300 });
  const casos = await p.evaluate(async () => {
    const { ritmo } = await import(performance.getEntriesByType('resource').find(x => /blood\/comando\.js/.test(x.name)).name);
    const roda = (inteiro, movido, tela, seg, antes = null) => { let on = false, vez = 0, trocas = 0; const r = ritmo(antes, s => { on = s; trocas++; }, () => {}); for (let t = 0; t < seg * 1000;) { const c = on && (vez ^= 1) ? movido : typeof inteiro === 'function' ? inteiro(t) : inteiro, ms = Math.max(1, Math.ceil(c / tela - .05)) * tela; t += ms; r(ms); } return [on, trocas]; };
    return { rapido: roda(10, 3, 16.67, 120), lento: roda(25, 6, 16.67, 50), quente: roda(t => t > 60e3 ? 25 : 12, 5, 16.67, 80), igual: roda(25, 24, 16.67, 300), economia: roda(20, 5, 33.3, 300), melhorou: roda(10, 3, 16.67, 120, { liga: true, sem: 33, com: 20 }), dobro: [34, 46, 24].map(F => { let on = true, n = 1, k = 0, livre = 0, fila = [], ult = 0, dois = 0, tudo = 0; const r = ritmo({ liga: true }, x => { on = x; }, () => {}, true, x => { n = x; }); for (let v = 1; v < 7200; v++) { const t = v * 16.67; fila = fila.filter(x => x > t); if (fila.length >= 3) continue; const c = on && k < n ? (k++, 5) : (k = 0, F); livre = Math.max(livre, t) + c; fila.push(livre); if (ult) r(t - ult); ult = t; tudo++; if (n === 2) dois++; } return dois / tudo; }), folgado: (() => { let pior = 0; for (let k = 1; k <= 20; k++) { let s = k * 7919, on = false, liga = 0, T = 0; const R = () => (s = s * 16807 % 2147483647) / 2147483647, r = ritmo(null, x => { on = x; }, () => {}); while (T < 300e3) { const ms = R() < .008 ? 66.7 + Math.floor(R() * 6) * 16.67 : R() < .05 ? 33.3 : 16.67; T += ms; if (on) liga += ms; r(ms); } pior = Math.max(pior, liga / T); } return pior; })(),
      vaivem: (() => { let soma = 0; for (let k = 1; k <= 20; k++) { let s = k * 7919, on = false, liga = 0, T = 0, ate = 0, p = 0; const R = () => (s = s * 16807 % 2147483647) / 2147483647, r = ritmo(null, x => { on = x; }, () => {}); while (T < 150e3) { if (T > ate) { p = R() < .15 ? .35 + R() * .3 : .01; ate = T + 2000 + R() * 6000; } const ms = R() < (on ? .01 : p) ? 33.33 : 16.67; T += ms; if (on) liga += ms; r(ms); } soma += liga / T; } return soma / 20; })(),
      azar: (() => { let pior = 1; for (let k = 1; k <= 20; k++) { let s = k * 7919, on = false, vez = 0, liga = 0, T = 0, cena = 1, ate = 0; const R = () => (s = s * 16807 % 2147483647) / 2147483647, r = ritmo(null, x => { on = x; }, () => {}); while (T < 600e3) { if (T > ate) { cena = .65 + R() * .7; ate = T + 3000 + R() * 15000; } const c = Math.max(9, (on && (vez ^= 1) ? 8 : 45 * cena * (1 + .35 * Math.min(1, T / 3e5))) * (.8 + R() * .4)) + (R() < .03 ? 40 + R() * 150 : 0), ms = Math.max(1, Math.ceil(c / 11.11 - .05)) * 11.11; T += ms; if (on) liga += ms; r(ms); } pior = Math.min(pior, liga / T); } return pior; })(), opcao: !!document.querySelector('#ops #dobra') };
  });
  diz(!casos.rapido[0] && !casos.rapido[1], 'quem segura 60 fica sempre com o quadro inteiro'); diz(casos.lento[0] && casos.quente[0], 'quem não segura, ou esquenta, passa a mover');
  diz(!casos.igual[0] && !casos.economia[0] && casos.igual[1] <= 10, 'onde não ajuda, desiste, e tenta cada vez menos', casos.igual[1] + ' trocas em 5 min'); diz(!casos.melhorou[0], 'volta ao inteiro quando sobra folga'); diz(casos.azar > .8, 'em celular lento, com a cena mudando, esquentando e dando trancos, quase não desliga', `ligado ${Math.round(casos.azar * 100)}% do tempo no pior de 20`); diz(casos.dobro[0] > .5 && casos.dobro[1] > .7 && casos.dobro[2] < .05, 'só move dois seguidos no aparelho que com um ainda fica lento', casos.dobro.map(x => Math.round(x * 100) + '%').join(', ')); diz(casos.folgado < .02, 'a quase 60, com trancos soltos, fica no quadro inteiro', `ligado ${Math.round(casos.folgado * 100)}% do tempo no pior de 20`); diz(casos.vaivem < .2, 'a uns 57, com uma esquina pesada de vez em quando, quase não liga', `ligado ${Math.round(casos.vaivem * 100)}% do tempo`); diz(!casos.opcao, 'não tem opção para isso');
  await p.evaluate("document.getElementById('play').click()"); const provou = await p.waitForFunction("document.body.dataset.dobra==='1'", null, { timeout: 40000, polling: 50 }).then(() => true, () => false);
  const largou = provou && await p.waitForFunction("document.body.dataset.dobra===''&&localStorage.gtasl_ritmo", null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
  diz(provou && largou, 'no jogo aberto, experimenta e larga sozinho', await p.evaluate('localStorage.gtasl_ritmo'));
  // quem ficou ligado da última vez já começa ligado
  await p.evaluate("localStorage.gtasl_ritmo=JSON.stringify({liga:true,sem:40,com:25})"); await p.reload(); await p.waitForFunction('window.READY', null, { timeout: 90000, polling: 300 }); await p.evaluate("document.getElementById('play').click()");
  diz(await p.waitForFunction("document.body.dataset.dobra==='1'", null, { timeout: 5000, polling: 50 }).then(() => true, () => false), 'fecha e abre com a escolha guardada'); await p.close();
}
await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
