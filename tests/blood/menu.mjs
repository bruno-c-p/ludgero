// Confere a casca do menu no jogo de verdade: teclado, controle e toque andam por ela, e pausar, voltar e a captura do mouse seguem inteiros.
import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/sala/') return r.end('{"gtasl":1}'); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), TOQUE = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true };

// Nada é pintado, que aqui não faz falta. O controle é de mentira, e conta quantas vezes o jogo pediu o mouse
const espia = () => {
  const G = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) G[k] = () => { }; const x = G.getExtension; G.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); };
  window.PEDIU = 0; Element.prototype.requestPointerLock = async () => { PEDIU++; if (window.NEGA) throw new Error('recusado'); };
  window.CONTROLE = null; navigator.getGamepads = () => [window.CONTROLE];
  window.aperta = async (...l) => { const poe = l => { CONTROLE = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: l.includes(i), value: +l.includes(i) })) }; }, quadros = async n => { while (n--) await new Promise(r => requestAnimationFrame(r)); }; poe(l); await quadros(6); poe([]); await quadros(6); };
};
async function jogador(mais = {}, teste = '') {
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 }, ...mais }), quebras = []; cx.setDefaultTimeout(60e3); await cx.addInitScript(espia);
  await cx.routeWebSocket(/\/sala\//, w => w.onMessage(m => { if (m === '.') w.send('.'); else if (JSON.parse(m).t === 'oi') w.send(JSON.stringify({ t: 'ola', i: 1, g: [], h: 15, c: 0 })); }));
  const p = await cx.newPage(); p.on('pageerror', x => quebras.push(String(x))); await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?mudo&escala=.3${teste}`); if (teste) { await p.waitForFunction('window.T?.jogo', null, { polling: 50 }); await p.evaluate(() => T.pronto()); } else { await p.waitForFunction('window.READY', null, { polling: 200 }); await p.locator('#menu.on:not(.carrega)').waitFor(); } return { cx, p, quebras };
}
const jogando = p => p.evaluate(() => document.body.classList.contains('jogando') && !document.getElementById('menu').classList.contains('on')), foco = p => p.evaluate(() => { const a = document.activeElement; return a === document.body ? '' : a.id || a.dataset.grupo || a.dataset.sub || a.dataset.op || a.dataset.som || a.dataset.efeito || a.textContent; }), aba = p => p.evaluate(() => document.getElementById('menu').dataset.aba), dicas = p => p.locator('.dicas').innerText().then(t => t.replace(/\s+/g, ' '));
const aperta = async (p, ...l) => { for (const k of l) await p.keyboard.press(k); }, entraNoJogo = async p => { await p.locator('#play').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); }, assenta = p => p.waitForTimeout(320), pausa = async p => { await p.keyboard.press('KeyP'); await p.locator('#jog').waitFor(); await assenta(p); };

const CASOS = {
  async 'teclado: anda nos painéis, troca de aba, muda valor, e o Esc volta em dois passos'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); assert.deepEqual([await aba(p), await foco(p)], ['jog', 'segue']);
    await aperta(p, 'ArrowDown'); assert.equal(await foco(p), 'ofab'); await aperta(p, 'KeyW'); assert.equal(await foco(p), 'segue');
    await aperta(p, 'KeyE'); assert.equal(await aba(p), 'sla'); assert.notEqual(await foco(p), 'sln', 'cair num campo de texto prenderia o Q e o E'); await aperta(p, 'KeyE'); assert.deepEqual([await aba(p), await foco(p)], ['ops', 'g-graficos']);
    await aperta(p, 'ArrowDown', 'ArrowDown'); assert.equal(await foco(p), 'g-som'); assert.equal(await p.locator('#g-som').isVisible(), true, 'andar na lista já mostra o grupo'); assert.match(await dicas(p), /Esc ?Voltar pro jogo/);
    await aperta(p, 'ArrowRight'); assert.equal(await foco(p), 'geral'); const era = +await p.locator('[data-som=geral]').inputValue(); await aperta(p, 'KeyA', 'ArrowLeft'); assert.ok(Math.abs(era - .1 - await p.locator('[data-som=geral]').inputValue()) < 1e-6); assert.equal(await foco(p), 'geral', 'mudar o valor não tira o foco'); assert.match(await dicas(p), /Mudar/);
    await aperta(p, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'); assert.equal(await foco(p), 'mudo'); await aperta(p, 'Enter'); assert.equal(await p.locator('[data-som=mudo]').isChecked(), true); await aperta(p, 'Enter');
    await aperta(p, 'Escape'); assert.deepEqual([await aba(p), await foco(p), await jogando(p)], ['ops', 'g-som', false], 'o primeiro Esc volta para a lista'); await aperta(p, 'Escape'); assert.equal(await jogando(p), true, 'o segundo volta pro jogo');
    await pausa(p); await aperta(p, 'KeyQ'); assert.equal(await aba(p), 'aju'); for (const s of ['a-veiculo', 'a-drone', 'a-creditos']) { await aperta(p, 'KeyS'); assert.equal(await p.locator('#' + s).isVisible(), true); } return j;
  },
  async 'toda opção à vista é alcançada só com as setas'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); await aperta(p, 'KeyE');
    const alcanca = async painel => { // parte de cada alvo já visto e aperta as quatro setas
      const marca = () => p.evaluate(() => { const a = document.activeElement; if (a.dataset.n) return null; a.dataset.n = document.querySelectorAll('[data-n]').length + 1; return a.dataset.n; }), fila = [await marca()];
      for (let n; n = fila.shift();) for (const k of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']) { const pula = await p.evaluate(([n, k]) => { const e = document.querySelector(`[data-n="${n}"]`); e.focus(); return !e.offsetParent || e.type === 'range' && /Left|Right/.test(k); }, [n, k]); if (pula) continue; await aperta(p, k); const novo = await marca(); if (novo) fila.push(novo); }
      return p.evaluate(s => [...document.querySelectorAll(`${s} .corpo :is(button,input)`)].filter(e => e.offsetParent && !e.dataset.n).map(e => e.id || e.dataset.efeito || e.textContent), painel);
    };
    assert.deepEqual(await alcanca('#sla'), []); await p.locator('.abas [data-tab=ops]').click(); assert.deepEqual(await alcanca('#ops'), []); return j;
  },
  async 'Esc e P: segurar não atravessa, o P sai de qualquer lugar, e o mouse volta na primeira tecla'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await p.keyboard.down('Escape'); await p.locator('#jog').waitFor(); await assenta(p); for (let i = 0; i < 3; i++) await p.keyboard.down('Escape'); assert.equal(await jogando(p), false, 'o Esc segurado que pausou não volta sozinho'); await p.keyboard.up('Escape');
    await p.evaluate(() => { window.NEGA = 1; window.PEDIU = 0; }); await aperta(p, 'Escape'); assert.equal(await jogando(p), true); const n = await p.evaluate('PEDIU'); assert.equal(n, 1); await aperta(p, 'KeyW'); assert.equal(await p.evaluate('PEDIU'), 2, 'recusado depois do Esc, pede o mouse de novo na primeira tecla');
    await pausa(p); await aperta(p, 'KeyE', 'KeyE', 'ArrowDown', 'ArrowDown', 'ArrowRight'); assert.equal(await foco(p), 'geral'); await aperta(p, 'KeyP'); assert.equal(await jogando(p), true, 'P com o foco numa barra');
    await pausa(p); await aperta(p, 'KeyE'); await p.locator('#sln').focus(); await p.keyboard.type('pepe qwe'); assert.equal(await p.locator('#sln').inputValue(), 'pepe qwe', 'no campo as letras são letras'); assert.deepEqual([await aba(p), await jogando(p)], ['sla', false]);
    await p.locator('#sai').click(); assert.equal(await jogando(p), true, 'o botão Voltar'); await pausa(p); await aperta(p, 'Enter'); assert.equal(await jogando(p), true, 'Enter ao pausar segue o jogo');
    await pausa(p); await p.locator('#ofab').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); await p.waitForFunction("/carro|oficina/i.test(document.getElementById('toast').textContent)||!document.getElementById('ofi').hidden"); return j;
  },
  async 'diálogo: no de perigo o foco começa em Cancelar, e o Esc só cancela'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); await aperta(p, 'KeyE'); await p.locator('#sln').fill('Ana'); await p.locator('#slv').click(); await p.waitForFunction("document.getElementById('social').classList.contains('on')&&document.body.classList.contains('jogando')");
    await pausa(p); await aperta(p, 'KeyE'); assert.equal(await foco(p), 'slj'); const pede = async () => { await p.locator('#sls').focus(); await aperta(p, 'Enter'); assert.equal(await foco(p), 'dinao'); }, naSala = () => p.evaluate("document.getElementById('social').classList.contains('on')");
    await pede(); await aperta(p, 'KeyE', 'Escape'); assert.deepEqual([await aba(p), await foco(p), await naSala(), await jogando(p)], ['sla', 'sls', true, false]); await pede(); await aperta(p, 'Enter'); assert.equal(await naSala(), true, 'Enter no começo cancela');
    await pede(); await aperta(p, 'ArrowLeft'); assert.equal(await foco(p), 'disim'); await aperta(p, 'Enter'); await p.waitForFunction("!document.getElementById('social').classList.contains('on')"); await p.waitForTimeout(200); assert.notEqual(await foco(p), '', 'o botão sumiu, e o foco foi para outro');
    await aperta(p, 'KeyE', 'KeyE', 'KeyQ'); await p.locator('#bmk').focus(); await aperta(p, 'Enter'); assert.equal(await foco(p), 'disim', 'no comum começa em confirmar'); await aperta(p, 'KeyP'); assert.equal(await jogando(p), true); await pausa(p); assert.equal(await p.locator('#dialogo').isVisible(), false); return j;
  },
  async 'controle: pausa, anda, troca de aba e volta, com as dicas dele'() {
    const j = await jogador(), { p } = j, botao = (...l) => p.evaluate(l => aperta(...l), l); await entraNoJogo(p); await botao(9); await assenta(p); assert.deepEqual([await aba(p), await foco(p)], ['jog', 'segue'], 'o Start que pausou não volta sozinho'); assert.match(await dicas(p), /LB RB/);
    await botao(5); await botao(5); assert.equal(await aba(p), 'ops'); await botao(13); assert.equal(await foco(p), 'g-controles'); await botao(0); assert.equal(await foco(p), 'sens'); const era = +await p.locator('#sens').inputValue(); await botao(15); assert.ok(+await p.locator('#sens').inputValue() > era); await botao(13); assert.equal(await foco(p), 'inv'); await botao(0); assert.equal(await p.locator('#inv').isChecked(), true); await botao(0);
    await botao(1); assert.equal(await foco(p), 'g-controles'); await botao(1); assert.equal(await jogando(p), true); await botao(9); await assenta(p); assert.equal(await jogando(p), false); await botao(4); assert.equal(await aba(p), 'aju'); await botao(9); assert.equal(await jogando(p), true, 'o Start que voltou não pausa de novo');
    await pausa(p); assert.match(await dicas(p), /Q E/, 'mexeu no teclado, as dicas trocam'); return j;
  },
  async 'toque: nada ganha foco sozinho, e todo alvo tem 44 px e cabe na tela'() {
    const j = await jogador(TOQUE), { p } = j; await p.locator('#play').tap(); await p.waitForFunction("document.body.classList.contains('jogando')"); await p.locator('.b .pausa').tap(); await p.locator('#jog').waitFor(); await assenta(p); assert.equal(await foco(p), ''); assert.equal(await p.locator('.dicas').isVisible(), false);
    const mede = nome => p.evaluate(() => { const l = [...document.querySelectorAll('.casca :is(button,input:not([type=checkbox]),label.row),#dialogo button')].filter(e => e.offsetParent), t = document.querySelector('.casca-topo'); return { baixo: l.map(e => [e.id || e.textContent.trim().slice(0, 30), e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.9 || r.width < 43.9).map(([n, r]) => `${n}: ${r.width.toFixed(1)}×${r.height.toFixed(1)}`), fora: l.filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1; }).map(e => e.id || e.textContent), cabeca: t.scrollWidth <= t.clientWidth + 1 }; }).then(r => assert.deepEqual(r, { baixo: [], fora: [], cabeca: true }, nome));
    await mede('jogo'); for (const t of ['sla', 'ops', 'aju']) { await p.locator(`.abas [data-tab=${t}]`).tap(); await mede(t); for (const i of await p.locator(`#${t} .col .item`).all()) { await i.tap(); await mede(t + ' ' + await i.textContent()); } }
    await p.locator('.abas [data-tab=ops]').tap(); await p.locator('[data-grupo=g-graficos]').tap(); await p.locator('#bmk').tap(); assert.equal(await p.evaluate("document.getElementById('dialogo').contains(document.activeElement)"), false); await mede('diálogo'); await p.locator('#dinao').tap(); await p.locator('#sai').tap(); assert.equal(await jogando(p), true); return j;
  },
  async 'oficina: num carro, abre pela pausa com teclado, controle e mouse, e fechar volta a dirigir'() {
    const j = await jogador({}, '&teste'), { p } = j; const entrou = await p.evaluate(async () => { // um Fusca que surge longe da cidade, por um lado ou pelo outro
      const V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k), passa = async (s, para = () => false) => { for (let i = 0; i < s * 30 && !para(); i++) { T.quadro(1 / 30); await new Promise(r => setTimeout(r, 2)); } }; T.e.jogo_estado(T.jogo, 1); window.PARADO = 1;
      for (let vez = 0; vez < 6 && T.n(7) !== 0; vez++) {
        T.e.jogo_vai(T.jogo, 900 + vez * 9, 900, 0, 15); await T.pronto(); await passa(.5); for (let i = 0; i < 80 && !T.e.jogo_surge(T.jogo, 2); i++) await passa(.1); let i = T.n(14) - 1; while (i > 0 && V(i, 3) !== 2) i--;
        for (const a of [2, -2]) { if (T.n(7) === 0) break; const y = V(i, 2); T.e.jogo_vai(T.jogo, V(i, 0) + a * Math.cos(y), V(i, 1) - a * Math.sin(y), 0, 15); await passa(.2); T.e.jogo_carro(T.jogo); await passa(4, () => T.n(7) === 0); }
      } window.PARADO = 0; return T.n(7) === 0;
    }); assert.ok(entrou, 'não entrou no carro: o caso não prova nada'); await p.waitForTimeout(1500); const abre = { teclado: () => aperta(p, 'ArrowDown', 'Enter'), controle: () => p.evaluate(async () => { await aperta(13); await aperta(0); }), mouse: () => p.locator('#ofab').click() };
    for (const [nome, f] of Object.entries(abre)) { await pausa(p); await f(); await p.locator('#ofi .oft').waitFor({ timeout: 10e3 }).catch(async () => assert.fail(`${nome}: a oficina não abriu: ` + await p.evaluate("JSON.stringify([document.getElementById('toast').textContent,document.getElementById('menu').className,document.activeElement.id,document.body.className,T.n(7)])"))); assert.notEqual(await p.locator('#ofi h2').textContent(), 'Garagem', nome); assert.equal(await p.locator('#menu').isVisible(), false, nome); await p.locator('[data-parte=pintura]').waitFor(); await aperta(p, 'Escape'); assert.equal(await p.locator('#ofi').isVisible(), false); assert.deepEqual([await jogando(p), await p.evaluate('T.n(7)')], [true, 0], nome); } return j;
  },
  async 'capa: a casca abre por cima e o Esc volta para o mesmo botão'() {
    const j = await jogador(), { p } = j; await assenta(p); assert.equal(await foco(p), 'play'); await p.locator('nav [data-tab=ops]').click(); assert.equal(await aba(p), 'ops'); assert.equal(await p.locator('.abas [data-tab=jog]').isVisible(), false); await aperta(p, 'ArrowRight', 'Escape', 'Escape');
    assert.equal(await aba(p), undefined); assert.equal(await p.evaluate('document.activeElement.dataset.tab'), 'ops'); await p.locator('nav [data-ir=a-creditos]').click(); assert.equal(await p.locator('#a-creditos').isVisible(), true); await p.locator('#sai').click(); assert.equal(await p.locator('#play').isVisible(), true); return j;
  },
};
setTimeout(() => { console.log('RUIM: passou de 5 minutos'); process.exit(1); }, 300e3).unref(); let ruins = 0; const so = process.argv[2], fila = Object.entries(CASOS).filter(([n]) => !so || n.includes(so));
await Promise.all([0, 1, 2].map(async () => { for (let c; c = fila.shift();) { const [nome, f] = c, t = Date.now(); try { const j = await f(); assert.deepEqual(j.quebras, []); await j.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 900)); } } }));
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Menu certo.'); process.exit(ruins ? 1 : 0);
