// Opções no tamanho de celular, com toques de verdade: cada barra responde na altura da linha dela sem mexer nas vizinhas, e "Mais fps (em teste)" liga, desliga e fica guardado.
// Uso: node confere-opcoes.mjs https://endereco  (precisa do playwright-core; ver confere-partes.mjs). FOTO=pasta guarda as telas.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/usr/lib/node_modules/')(process.env.PLAYWRIGHT ? 'playwright-core' : 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const base = process.argv[2].replace(/\/$/, ''); let ruins = 0; const diz = (certo, nome, nota = '') => { console.log(certo ? 'ok:' : 'RUIM:', nome, nota); if (!certo) ruins++; };
for (const [w, h] of [[844, 390], [667, 375]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), cdp = await c.newCDPSession(p), erros = []; p.setDefaultTimeout(240e3); p.on('pageerror', x => erros.push(String(x).slice(0, 300)));
  const botao = t => p.evaluateHandle(t => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === t && x.offsetParent), t).then(x => x.asElement()), espera = () => p.waitForFunction(() => window.READY && document.getElementById('dobra'), null, { timeout: 300e3, polling: 500 });
  const opcoes = async () => { await (await botao('Opções')).tap(); await p.waitForTimeout(700); };
  const barras = () => p.evaluate(() => [...document.querySelectorAll('#ops input[type=range]')].map(x => +x.value));
  // sem ?mudo: com ele o som não carrega e os volumes não são guardados
  await p.goto(base + '/blood/?q=1'); await espera(); await opcoes(); if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/op-${w}.png` });
  const n = (await barras()).length; let tocadas = 0, vizinha = 0, muda = 0, coberta = 0;
  // a uns 4 px da divisa entre duas linhas o próprio Chrome escolhe para qual delas vai o toque, então as alturas ficam longe dela
  let ultimo = 0; for (let i = 0; i < n; i++) for (const alto of [.3, .5, .7]) for (const lado of [.25, .75]) {
    // o ponto é medido na linha da barra, não na barra: é onde o dedo cai
    // sem placa de vídeo um quadro leva segundos: rola primeiro e só toca depois de a rolagem aparecer na tela, senão o toque cai onde a linha estava antes
    await p.evaluate(i => new Promise(f => { document.querySelectorAll('#ops input[type=range]')[i].closest('.row').scrollIntoView({ block: 'center' }); requestAnimationFrame(() => requestAnimationFrame(f)); }), i);
    const q = await p.evaluate(([i, a, l]) => { const x = document.querySelectorAll('#ops input[type=range]')[i], y = x.closest('.row'), r = y.getBoundingClientRect(), s = x.getBoundingClientRect(), X = s.left + s.width * l, Y = r.top + r.height * a; return { X, Y, alvo: document.elementFromPoint(X, Y) === x }; }, [i, alto, lado]);
    const antes = await barras(); await p.touchscreen.tap(q.X, q.Y); await p.waitForTimeout(60); const depois = await barras(); tocadas++;
    if (!q.alvo) coberta++; if (depois.some((v, k) => k !== i && v !== antes[k])) { vizinha++; console.log(`  toque na barra ${i} (altura ${alto}, lado ${lado}): ${antes} para ${depois}`); }
    const [min, max] = await p.evaluate(i => { const x = document.querySelectorAll('#ops input[type=range]')[i]; return [+x.min, +x.max]; }, i); if (Math.abs((depois[i] - min) / (max - min) - lado) < .12 && depois[i] !== antes[i] || lado === ultimo && depois[i] === antes[i]) muda++; ultimo = lado;
  }
  diz(n > 4 && muda === tocadas, `${w}x${h}: a barra vai para onde o dedo toca`, `${muda} de ${tocadas} toques em ${n} barras`); diz(!vizinha && !coberta, `${w}x${h}: nenhum toque mexe na barra vizinha`, `${vizinha} erradas, ${coberta} cobertas`);
  // arrastar
  const s = await p.evaluate(() => { const x = document.querySelector('#ops input[type=range]'); x.closest('.row').scrollIntoView({ block: 'center' }); return new Promise(f => requestAnimationFrame(() => requestAnimationFrame(() => { const r = x.getBoundingClientRect(); f({ l: r.left, w: r.width, y: r.top + r.height / 2 }); }))); }), dedo = (type, f) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: s.l + s.w * f, y: s.y }] });
  await dedo('touchStart', .2); const v0 = (await barras())[0]; for (let f = .25; f <= .81; f += .05) { await dedo('touchMove', f); await p.waitForTimeout(20); } await dedo('touchEnd'); const v1 = (await barras())[0]; diz(v1 > v0, `${w}x${h}: arrastar a barra`, `${v0} para ${v1}`);
  // Mais fps
  const est = () => p.evaluate(() => ({ marcado: document.getElementById('dobra').checked, vale: !!document.body.dataset.dobra, visto: !!document.getElementById('dobra').offsetParent })), linha = () => p.evaluateHandle(() => document.getElementById('dobra').closest('.row')).then(x => x.asElement());
  const e0 = await est(), b0 = await barras(); await (await linha()).tap(); await p.waitForTimeout(300); const e1 = await est(); if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/fps-${w}.png` });
  diz(e0.visto && !e0.marcado && !e0.vale, `${w}x${h}: "Mais fps" aparece, desligado`); diz(e1.marcado && e1.vale, `${w}x${h}: um toque liga`); diz(String(b0) === String(await barras()), `${w}x${h}: ligar não mexe nas barras`);
  await p.reload(); await espera(); const e2 = await est(), b2 = await barras(); diz(e2.marcado && e2.vale, `${w}x${h}: continua ligado ao recarregar`); diz(String(b2) === String(b0), `${w}x${h}: as barras continuam onde ficaram`, `${b0} / ${b2}`);
  await opcoes(); await (await linha()).tap(); await p.waitForTimeout(300); const e3 = await est(); diz(!e3.marcado && !e3.vale, `${w}x${h}: outro toque desliga`);
  diz(!erros.length, `${w}x${h}: sem erro na página`, erros.slice(0, 3).join(' | ')); await c.close();
}
await b.close(); process.exit(ruins ? 1 : 0);
