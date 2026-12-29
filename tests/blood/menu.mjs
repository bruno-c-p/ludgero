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
  window.DRAWN = 0; const fence = G.fenceSync; G.fenceSync = function (...a) { DRAWN++; return fence.apply(this, a); }; // one per frame the game draws
  window.PEDIU = 0; Element.prototype.requestPointerLock = async () => { PEDIU++; if (window.NEGA) throw new Error('recusado'); };
  window.CONTROLE = null; window.READS = 0; navigator.getGamepads = () => { READS++; return [window.CONTROLE]; };
  window.hold = l => { CONTROLE = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: l.includes(i), value: +l.includes(i) })) }; };
  // Counts frames in which someone read the gamepad, because a busy machine can skip many. A direction is released after one: on a slow frame a second read would come after 380 ms, and count as holding it to repeat.
  const read = async n => { for (const end = performance.now() + 10e3; n;) { READS = 0; await new Promise(r => requestAnimationFrame(() => setTimeout(r))); if (READS) n--; else if (performance.now() > end) throw new Error('nobody read the gamepad for 10 s'); } };
  window.aperta = async (...l) => { const n = l.some(b => b >= 12 && b <= 15) ? 1 : 6; hold(l); await read(n); hold([]); await read(n); };
};
async function jogador(mais = {}, teste = '', aviso = false) {
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 }, ...mais }), quebras = []; cx.setDefaultTimeout(60e3); await cx.addInitScript(espia); if (aviso) await cx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true })); // em navegador de teste o aviso da coleta não aparece
  await cx.routeWebSocket(/\/sala\//, w => w.onMessage(m => { if (m === '.') w.send('.'); else if (JSON.parse(m).t === 'oi') w.send(JSON.stringify({ t: 'ola', i: 1, g: [], h: 15, c: 0 })); }));
  const p = await cx.newPage(); p.on('pageerror', x => quebras.push(String(x))); await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?mudo&escala=.3${teste}`); if (teste) { await p.waitForFunction('window.T?.jogo', null, { polling: 50 }); await p.evaluate(() => T.pronto()); } else { await p.waitForFunction('window.READY', null, { polling: 200 }); await p.locator('#menu.on:not(.carrega)').waitFor(); } return { cx, p, quebras };
}
const jogando = p => p.evaluate(() => document.body.classList.contains('jogando') && !document.getElementById('menu').classList.contains('on')), foco = p => p.evaluate(() => { const a = document.activeElement; return a === document.body ? '' : a.id || a.dataset.grupo || a.dataset.sub || a.dataset.op || a.dataset.som || a.dataset.efeito || a.textContent; }), aba = p => p.evaluate(() => document.getElementById('menu').dataset.aba), dicas = p => p.locator('.dicas').innerText().then(t => t.replace(/\s+/g, ' '));
const aperta = async (p, ...l) => { for (const k of l) await p.keyboard.press(k); }, entraNoJogo = async p => { await p.locator('#play').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); }, assenta = p => p.waitForTimeout(320), pausa = async p => { await p.keyboard.press('KeyP'); await p.locator('#jog').waitFor(); await assenta(p); };

async function noFusca(p) {
    const entrou = await p.evaluate(async () => { // um Fusca que surge longe da cidade, por um lado ou pelo outro
      const V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k), passa = async (s, para = () => false) => { for (let i = 0; i < s * 30 && !para(); i++) { T.quadro(1 / 30); await new Promise(r => setTimeout(r, 2)); } }; T.e.jogo_estado(T.jogo, 1); window.PARADO = 1;
      for (let vez = 0; vez < 6 && T.n(7) !== 0; vez++) {
        T.e.jogo_vai(T.jogo, 900 + vez * 9, 900, 0, 15); await T.pronto(); await passa(.5); for (let i = 0; i < 80 && !T.e.jogo_surge(T.jogo, 2); i++) await passa(.1); let i = T.n(14) - 1; while (i > 0 && V(i, 3) !== 2) i--;
        for (const a of [2, -2]) { if (T.n(7) === 0) break; const y = V(i, 2); T.e.jogo_vai(T.jogo, V(i, 0) + a * Math.cos(y), V(i, 1) - a * Math.sin(y), 0, 15); await passa(.2); T.e.jogo_carro(T.jogo); await passa(4, () => T.n(7) === 0); }
      } window.PARADO = 0; return T.n(7) === 0;
    }); assert.ok(entrou, 'não entrou no carro: o caso não prova nada'); await p.waitForTimeout(1500);
}
const abreOficina = async (p, f) => { await f(); await p.locator('#ofi [data-fecha]').waitFor({ timeout: 10e3 }); await p.waitForTimeout(150); }, naOficina = p => p.locator('#ofi').isVisible(), peca = (p, de, casas, n = 1) => drawn(p).then(() => p.evaluate(([de, casas, n]) => T.e.jogo_kit_de(T.jogo, n) >>> de & (1 << casas) - 1, [de, casas, n]));
/** What the page asks of the game waits in a queue until the next drawn frame, which a busy GPU can delay. */
const drawn = p => p.evaluate(() => DRAWN).then(n => p.waitForFunction(n => DRAWN > n, n, { timeout: 10e3 }));
const focoOfi = p => p.evaluate(() => { const a = document.activeElement; return !document.getElementById('ofi').contains(a) || !a.offsetParent ? '' : a.dataset.parte || a.getAttribute('aria-label') || a.textContent; });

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
    await botao(1); assert.equal(await foco(p), 'g-controles'); await botao(1); assert.equal(await jogando(p), true); await botao(9); await assenta(p); assert.equal(await jogando(p), false); await botao(4); assert.equal(await aba(p), 'aju'); await botao(9); await pausa(p); await botao(9); assert.equal(await jogando(p), true, 'o Start que voltou não pausa de novo');
    await pausa(p); assert.match(await dicas(p), /Q E/, 'mexeu no teclado, as dicas trocam'); return j;
  },
  async 'toque: nada ganha foco sozinho, e todo alvo tem 44 px e cabe na tela'() {
    const j = await jogador(TOQUE, '', true), { p } = j; await p.locator('#play').tap(); await p.waitForFunction("document.body.classList.contains('jogando')"); await p.locator('.b .pausa').tap(); await p.locator('#jog').waitFor(); await assenta(p); assert.equal(await foco(p), ''); assert.equal(await p.locator('.dicas').isVisible(), false); assert.equal(await p.locator('#aviso').isVisible(), true);
    const mede = nome => p.evaluate(() => { const l = [...document.querySelectorAll('.casca :is(button,input:not([type=checkbox]),label.row),#dialogo button,#aviso button')].filter(e => e.offsetParent), t = document.querySelector('.casca-topo'); return { baixo: l.map(e => [e.id || e.textContent.trim().slice(0, 30), e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.9 || r.width < 43.9).map(([n, r]) => `${n}: ${r.width.toFixed(1)}×${r.height.toFixed(1)}`), fora: l.filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1; }).map(e => e.id || e.textContent), cabeca: t.scrollWidth <= t.clientWidth + 1 }; }).then(r => assert.deepEqual(r, { baixo: [], fora: [], cabeca: true }, nome));
    await mede('jogo'); for (const t of ['sla', 'ops', 'aju']) { await p.locator(`.abas [data-tab=${t}]`).tap(); await mede(t); for (const i of await p.locator(`#${t} .col .item`).all()) { await i.tap(); await mede(t + ' ' + await i.textContent()); } }
    await p.locator('.abas [data-tab=ops]').tap(); await p.locator('[data-grupo=g-graficos]').tap(); await p.locator('#bmk').tap(); assert.equal(await p.evaluate("document.getElementById('dialogo').contains(document.activeElement)"), false); await mede('diálogo'); await p.locator('#dinao').tap(); await p.locator('#sai').tap(); assert.equal(await jogando(p), true); return j;
  },
  async 'oficina: num carro, abre pela pausa com teclado, controle e mouse, e fechar volta a dirigir'() {
    const j = await jogador({}, '&teste'), { p } = j; await noFusca(p); const abre = { teclado: () => aperta(p, 'ArrowDown', 'Enter'), controle: () => p.evaluate(async () => { await aperta(13); await aperta(0); }), mouse: () => p.locator('#ofab').click() };
    for (const [nome, f] of Object.entries(abre)) { await pausa(p); await f(); await p.locator('#ofi .casca').waitFor({ timeout: 10e3 }).catch(async () => assert.fail(`${nome}: a oficina não abriu: ` + await p.evaluate("JSON.stringify([document.getElementById('toast').textContent,document.getElementById('menu').className,document.activeElement.id,document.body.className,T.n(7)])"))); assert.equal(await p.locator('#ofi [data-oficina]').getAttribute('aria-selected'), 'true', nome); assert.equal(await p.locator('#menu').isVisible(), false, nome); await p.locator('[data-parte=pintura]').waitFor(); await aperta(p, 'Escape'); assert.equal(await p.locator('#ofi').isVisible(), false); assert.deepEqual([await jogando(p), await p.evaluate('T.n(7)')], [true, 0], nome); } return j;
  },
  async 'oficina só com teclado: escolhe a parte, passa pelas faixas, ajusta, vê a garagem e sai'() {
    const j = await jogador({}, '&teste'), { p } = j; await noFusca(p); await abreOficina(p, () => aperta(p, 'Tab')); assert.equal(await focoOfi(p), 'altura');
    const esc = () => p.locator('#ofi .dicas').innerText().then(t => /Esc\s*(Voltar pro jogo|Voltar)/.exec(t)?.[1]); assert.equal(await esc(), 'Voltar pro jogo', 'na lista, o Esc sai'); const [cx, cy] = await p.evaluate(() => { const r = document.querySelector('#ofi .meio').getBoundingClientRect(); return [r.left + 40, r.top + 40]; });
    await p.mouse.click(cx, cy); assert.deepEqual([await focoOfi(p), await esc()], ['altura', 'Voltar pro jogo'], 'clicar no carro não perde o foco'); await p.locator('#ofi [type=range]').first().click(); assert.equal(await esc(), 'Voltar', 'numa barra clicada'); await p.mouse.click(cx, cy); assert.equal(await esc(), 'Voltar'); await aperta(p, 'Escape'); assert.deepEqual([await focoOfi(p), await esc(), await naOficina(p)], ['altura', 'Voltar pro jogo', true]); await p.locator('#ofi [data-altura="0"]').click(); await aperta(p, 'Escape');
    await aperta(p, 'ArrowDown'); assert.equal(await focoOfi(p), 'rodas'); await aperta(p, 'ArrowRight'); assert.equal(await focoOfi(p), 'Original'); await aperta(p, 'KeyD', 'ArrowRight', 'ArrowRight'); assert.equal(await focoOfi(p), 'Dupla'); assert.equal(await peca(p, 26, 3, 2), 0, 'passar pela faixa não escolhe'); await aperta(p, 'Enter'); assert.equal(await peca(p, 26, 3, 2), 3); assert.equal(await focoOfi(p), 'Dupla', 'escolher não tira o foco');
    await aperta(p, 'ArrowDown', 'ArrowRight', 'Space'); assert.equal(await peca(p, 24, 1, 2), 1, 'a cor da roda'); await aperta(p, 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowLeft'); assert.equal(await peca(p, 16, 3), 1, 'o aro'); assert.match(await focoOfi(p), /^Aro: \+1/);
    await aperta(p, 'Escape'); assert.deepEqual([await focoOfi(p), await naOficina(p)], ['rodas', true], 'o primeiro Esc volta para a lista'); await aperta(p, 'KeyW', 'ArrowRight', 'ArrowDown'); assert.match(await p.evaluate('document.activeElement.type'), /range/); await aperta(p, 'ArrowLeft'); assert.equal(await peca(p, 0, 5), 1, 'a barra da frente');
    await aperta(p, 'Escape', 'KeyS', 'KeyS', 'ArrowRight', 'ArrowDown', 'ArrowRight'); assert.equal(await peca(p, 21, 3), 1, 'o acabamento'); await p.waitForTimeout(900); assert.deepEqual(await p.evaluate("Object.keys(JSON.parse(localStorage.gtasl_garagem_fotos))"), ['2'], 'a foto do carro mexido');
    await aperta(p, 'KeyE'); assert.equal(await p.locator('#ofi [data-garagem]').getAttribute('aria-selected'), 'true'); assert.equal(await focoOfi(p), 'Fusquinha'); assert.equal(await esc(), 'Voltar pro jogo', 'na garagem não há lista: o Esc sai'); await aperta(p, 'Escape'); assert.deepEqual([await naOficina(p), await jogando(p)], [false, true]); await abreOficina(p, () => aperta(p, 'Tab')); await aperta(p, 'KeyE', 'KeyQ'); assert.equal(await focoOfi(p), 'pintura');
    assert.ok(await p.evaluate('T.n(5)') < .5, 'as teclas não mexem no carro'); await aperta(p, 'Escape'); assert.deepEqual([await naOficina(p), await jogando(p)], [false, true]); await abreOficina(p, () => aperta(p, 'Tab')); await aperta(p, 'KeyP'); assert.deepEqual([await naOficina(p), await jogando(p)], [false, true]); await pausa(p); return j;
  },
  async 'balcão: Fechar mostra a tecla ou o botão do aparelho em uso, e ele fecha'() {
    const j = await jogador({}, '&teste'), { p } = j, aberto = () => p.locator('#balcao').isVisible(), tecla = () => p.locator('#balcaox kbd:visible').allInnerTexts(), abre = async f => { await f(); await p.locator('#balcao').waitFor({ timeout: 10e3 }); }, fecha = () => p.locator('#balcao').waitFor({ state: 'hidden', timeout: 10e3 });
    await p.evaluate(async () => { T.e.jogo_estado(T.jogo, 1); T.e.jogo_vai(T.jogo, -9.7, -74.2, 0, 15); window.PARADO = 0; }); await p.locator('#chega').waitFor({ timeout: 30e3 });
    await abre(() => aperta(p, 'KeyE')); assert.deepEqual(await tecla(), ['E']); await aperta(p, 'KeyE'); await fecha(); await abre(() => p.evaluate(() => aperta(2))); assert.deepEqual(await tecla(), ['B']); await p.evaluate(() => aperta(1)); await fecha(); assert.equal(await aberto(), false); return j;
  },
  async 'gamepad: a short Start pauses even while the GPU is behind'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await assenta(p); assert.equal(await jogando(p), true);
    const during = await p.evaluate(async () => {
      const G = WebGL2RenderingContext.prototype, real = G.getSyncParameter, frames = async n => { while (n--) await new Promise(r => requestAnimationFrame(r)); };
      G.getSyncParameter = () => G.UNSIGNALED; await frames(8); const before = DRAWN; hold([9]); await frames(6); hold([]); await frames(2); G.getSyncParameter = real; return DRAWN - before;
    }); assert.equal(during, 0, 'the game drew during the press, so this proves nothing'); await p.locator('#jog').waitFor({ timeout: 10e3 }); assert.equal(await foco(p), 'segue'); return j;
  },
  async 'oficina só com controle: da pausa até confirmar, voltar e sair'() {
    const j = await jogador({}, '&teste'), { p } = j, botao = async (...l) => { for (const b of l) await p.evaluate(b => aperta(b), b); }; await noFusca(p); await botao(9); await assenta(p); await botao(13); await abreOficina(p, () => botao(0)); assert.equal(await focoOfi(p), 'altura'); assert.match(await p.locator('#ofi .dicas').innerText(), /LB/);
    await botao(13, 0, 15, 15); assert.equal(await focoOfi(p), 'Palito'); await botao(0); assert.equal(await peca(p, 26, 3, 2), 2); await botao(13, 13, 15); assert.equal(await peca(p, 16, 3), 1); await botao(1); assert.deepEqual([await focoOfi(p), await naOficina(p)], ['rodas', true]);
    await botao(5); assert.equal(await focoOfi(p), 'Fusquinha'); await botao(4); assert.equal(await focoOfi(p), 'rodas'); await botao(13, 15); for (let i = 0; i < 20; i++) await botao(15); assert.equal(await focoOfi(p), 'Marrom', 'no controle a faixa acaba na última cor pronta'); await botao(0); await drawn(p); assert.equal(await p.evaluate('T.e.jogo_kit_de(T.jogo,3)'), 0x5a2d12);
    await botao(1, 1); assert.deepEqual([await naOficina(p), await jogando(p)], [false, true]); await botao(9); await assenta(p); assert.equal(await jogando(p), false, 'o Start volta a pausar'); await botao(13); await abreOficina(p, () => botao(0)); await botao(9); assert.deepEqual([await naOficina(p), await jogando(p)], [false, true], 'o Start sai'); return j;
  },
  async 'oficina no toque: nada ganha foco sozinho e todo alvo tem 44 px'() {
    const j = await jogador(TOQUE, '&teste'), { p } = j; await noFusca(p); await p.evaluate("document.body.classList.add('dedo')"); await abreOficina(p, () => p.locator('.topo.chave').tap()); assert.equal(await focoOfi(p), ''); assert.equal(await p.locator('#ofi .dicas').isVisible(), false);
    const mede = nome => p.evaluate(() => [...document.querySelectorAll('#ofi :is(button,label,input)')].filter(e => e.offsetParent).map(e => [e.getAttribute('aria-label') || e.textContent.trim(), e.getBoundingClientRect()]).filter(([, r]) => r.width < 43.9 || r.height < 43.9).map(([n, r]) => `${n}: ${r.width.toFixed(1)}×${r.height.toFixed(1)}`)).then(l => assert.deepEqual(l, [], nome));
    for (const b of await p.locator('#ofi .item').all()) { await b.tap(); await mede(await b.textContent()); } await p.locator('#ofi [data-parte=rodas]').tap(); await p.locator('#ofi [data-v="1"][data-peca=roda]').tap(); assert.equal(await peca(p, 26, 3, 2), 1); await p.locator('#ofi [data-peca=aro]').last().tap(); assert.equal(await peca(p, 16, 3), 1); await p.locator('#ofi [data-garagem]').tap(); await mede('garagem'); assert.equal(await focoOfi(p), ''); await p.locator('#ofi [data-fecha]').tap(); assert.equal(await naOficina(p), false); return j;
  },
  async 'oficina e garagem cabem em qualquer janela, com o carro inteiro no vão'() {
    const j = await jogador({}, '&teste'), { p } = j, ruins = []; await noFusca(p); await p.evaluate(() => localStorage.setItem('gtasl_garagem', JSON.stringify([1, 2, 3, 15, 23, 5].map(tipo => ({ tipo, ka: 4 << 21, kb: 0, cor: 0x1f6fe0, fabrica: 0 }))))); await abreOficina(p, () => aperta(p, 'Tab'));
    for (const [width, height] of [[1280, 720], [960, 1080], [1024, 768], [1280, 1024], [2560, 1080], [844, 390], [667, 375], [700, 900], [1001, 700]]) {
      await p.setViewportSize({ width, height }); await p.locator('#ofi [data-oficina]').click();
      for (const parte of ['altura', 'rodas', 'pintura', 'motor', 'garagem']) {
        await p.locator(parte === 'garagem' ? '#ofi [data-garagem]' : `#ofi [data-parte=${parte}]`).click(); if (parte === 'altura') await p.waitForTimeout(1600);
        const r = await p.evaluate(parte => { const q = e => e.getBoundingClientRect(), ve = l => [...document.querySelectorAll('#ofi ' + l)].filter(e => e.offsetParent), nome = e => e.dataset.ponto || e.getAttribute('aria-label') || e.textContent.trim().slice(0, 24), l = [], topo = ve('.casca-topo button');
          for (const e of topo) { const x = q(e); if (x.left < 0 || x.right > innerWidth + .5 || x.top < 0 || e.scrollWidth > e.clientWidth + 1) l.push(`${nome(e)} cortado`); for (const o of topo) { const y = q(o); if (o !== e && x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1) l.push(`${nome(e)} em cima de ${nome(o)}`); } }
          for (const e of ve(':is(.col,.lado) :is(button,h2,h3,p,b,label.row)')) { if (e.closest('.cartas')) continue; const x = q(e), pai = q(e.closest('.col,.lado')); if (x.left < pai.left - 1 || x.right > pai.right + 1 || pai.right > innerWidth + 1 || pai.bottom > innerHeight + 1) l.push(`${nome(e)} sai do painel`); }
          const m = q(ve('.meio')[0]), c = q(ve('.meio .cartas')[0]); if (c.bottom > innerHeight + 1 || c.left < m.left - 1 || c.right > m.right + 1) l.push('a faixa sai do vão'); if (m.width < 200 || c.top - m.top < 110) l.push(`vão de ${Math.round(m.width)}×${Math.round(c.top - m.top)}`);
          if (parte === 'altura') { const ps = ve('.ofo'); if (ps.length !== 8) l.push(`${ps.length} pontos`); for (const e of ps) { const x = q(e), X = x.left + 22, Y = x.top + 22; if (X < m.left || X > m.right || Y < m.top || Y > c.top) l.push(`${nome(e)} fora do vão`); } } return [...new Set(l)]; }, parte);
        if (r.length) ruins.push(`${width}×${height} ${parte}: ${r.join(', ')}`);
      }
    } assert.deepEqual(ruins, []); return j;
  },
  async 'janela: a casca cabe em qualquer tamanho e proporção'() {
    const j = await jogador(), { p } = j, ruins = []; await entraNoJogo(p); await pausa(p);
    for (const [width, height] of [[960, 1080], [1000, 900], [1280, 1024], [1024, 768], [1100, 768], [1280, 720], [844, 390], [700, 900], [600, 1000], [900, 600], [1001, 1400], [2560, 1080], [667, 375]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(80);
      for (const s of ['jog', 'sla', 'ops:graficos', 'ops:controles', 'ops:som', 'ops:privacidade', 'aju:a-pe', 'aju:a-veiculo', 'aju:a-creditos']) {
        const r = await p.evaluate(s => { const [t, sub] = s.split(':'); document.querySelector(`.abas [data-tab=${t}]`).click(); if (sub) document.querySelector(t === 'ops' ? `[data-grupo=g-${sub}]` : `[data-sub=${sub}]`).click();
          const q = e => e.getBoundingClientRect(), nome = e => e.id || e.textContent.trim().slice(0, 20), ve = l => [...document.querySelectorAll(l)].filter(e => e.offsetParent), c = ve(`#${t} .corpo`)[0], cr = c && q(c), l = [];
          for (const e of ve('.casca-topo button,.casca-topo p')) { const x = q(e); if (x.left < 0 || x.right > innerWidth + .5 || x.top < 0 || x.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1) l.push(`${nome(e)} cortado`); for (const o of ve('.casca-topo button,.casca-topo p')) { const y = q(o); if (o !== e && x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1) l.push(`${nome(e)} em cima de ${nome(o)}`); } }
          for (const e of ve(`#${t} :is(.col,.corpo,.lado) :is(button,input,p,dd,h2,h3)`)) { const x = q(e), pai = q(e.closest('.col,.corpo,.lado')); if (x.left < pai.left - 1 || x.right > pai.right + 1 || pai.right > innerWidth + 1) l.push(`${nome(e)} sai do painel`); }
          if (c && (cr.width < Math.min(innerWidth - 60, 280) || cr.height < Math.min(innerHeight * .3, 260))) l.push(`conteúdo de ${Math.round(cr.width)}×${Math.round(cr.height)}`); return [...new Set(l)]; }, s);
        if (r.length) ruins.push(`${width}×${height} ${s}: ${r.join(', ')}`);
      }
    } assert.deepEqual(ruins, []); return j;
  },
  async 'foco à vista: no botão e no rosto já escolhidos'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); await aperta(p, 'KeyE');
    const cara = (l, foca) => p.evaluate(([l, foca]) => { const e = document.querySelector(l); if (foca) e.focus(); else document.getElementById('sai').focus(); for (const a of e.getAnimations()) a.finish(); const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.boxShadow].join(); }, [l, foca]);
    const difere = async (sim, nao) => { const [a, b, c] = [await cara(sim, true), await cara(sim, false), await cara(nao, true)]; assert.notEqual(a, b, `${sim}: o foco não aparece`); assert.notEqual(a, c, `${sim}: em foco não dá para ver que é o escolhido`); };
    await difere('#slp .on', '#slp button:not(.on)'); await p.locator('.abas [data-tab=ops]').click(); await difere('[data-op=sombra] .on', '[data-op=sombra] button:not(.on)'); await difere('#ops [data-q].on', '#ops [data-q]:not(.on)'); return j;
  },
  async 'Tab: preso no diálogo, e nunca deixa a tela sem foco'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); const fora = () => p.evaluate(() => { const a = document.activeElement; return a === document.body || !a.offsetParent || !document.getElementById('menu').contains(a); });
    for (const t of ['jog', 'sla', 'ops', 'aju']) { await p.locator(`.abas [data-tab=${t}]`).click(); for (const k of ['Tab', 'Shift+Tab']) for (let i = 0; i < 28; i++) { await aperta(p, k); assert.equal(await fora(), false, `${t}, ${k} ${i + 1}`); } }
    await p.locator('.abas [data-tab=ops]').click(); await p.locator('#bmk').click(); for (const k of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) { await aperta(p, k); assert.equal(await p.evaluate("document.getElementById('dialogo').contains(document.activeElement)"), true, k); }
    await p.locator('#dinao').click(); assert.equal(await foco(p), 'bmk'); await aperta(p, 'Tab'); assert.equal(await fora(), false, 'o Tab depois de Cancelar'); return j;
  },
  async 'mouse: clicar num texto não rola, e clicar num botão põe o foco nele mesmo no Safari'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); await p.locator('.abas [data-tab=ops]').click(); await p.locator('[data-op=limite] .on').click(); const topo = () => p.evaluate("document.querySelector('#ops .corpo').scrollTop");
    await p.evaluate("document.querySelector('#ops .corpo').scrollTop=1e4"); const era = await topo(); assert.ok(era > 100, 'não rolou: o caso não prova nada'); await p.locator('#g-graficos .nota:visible').last().click(); await p.waitForTimeout(100); assert.equal(await topo(), era);
    await p.evaluate(() => addEventListener('mousedown', e => { if (e.target.closest('button,label')) e.preventDefault(); }, true)); // o Safari não dá foco a botão clicado
    await p.locator('[data-grupo=g-som]').click(); assert.equal(await foco(p), 'g-som'); await p.locator('#g-som label.row').last().click(); assert.equal(await foco(p), 'mudo'); await p.locator('[data-grupo=g-graficos]').click(); await p.locator('#bmk').click(); await p.locator('#dinao').click(); assert.equal(await foco(p), 'bmk'); return j;
  },
  async 'dois toques rápidos em Voltar não pausam de novo'() {
    const j = await jogador(TOQUE), { p } = j; await p.locator('#play').tap(); await p.waitForFunction("document.body.classList.contains('jogando')"); await p.waitForTimeout(600); await p.locator('.b .pausa').tap(); await p.locator('#jog').waitFor(); await assenta(p);
    // Os toques vão com a hora marcada, para o intervalo não depender da carga da máquina. O atraso é quanto o segundo demora a ser atendido, como num celular lento em que voltar pro jogo trava a página
    const cdp = await j.cx.newCDPSession(p), [x, y] = await p.evaluate(() => { const r = document.querySelector('#sai').getBoundingClientRect(); return [r.right - 25, r.top + r.height / 2]; });
    await p.evaluate(() => { window.TOQUES = []; addEventListener('pointerdown', e => TOQUES.push([e.target.closest('button')?.id || e.target.closest('button')?.dataset.k, e.timeStamp]), true); });
    const doisToques = async (intervalo, atraso) => { await p.evaluate('TOQUES.length=0'); const t = Date.now() / 1000, toca = async s => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }], timestamp: t + s }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: t + s }); };
      await toca(0); await p.waitForFunction("document.body.classList.contains('jogando')"); await p.waitForTimeout(atraso); await toca(intervalo / 1000); await p.waitForFunction('TOQUES.length===2'); const l = await p.evaluate('TOQUES'); assert.deepEqual(l.map(q => q[0]), ['sai', 'KeyP'], 'o segundo toque tem de cair na Pausa'); assert.ok(Math.abs(l[1][1] - l[0][1] - intervalo) < 5, `intervalo de ${l[1][1] - l[0][1]} ms`); await p.waitForTimeout(100); };
    for (const [intervalo, atraso] of [[80, 0], [80, 700], [390, 700]]) { await doisToques(intervalo, atraso); assert.equal(await jogando(p), true, `toques com ${intervalo} ms, o segundo atendido ${atraso} ms depois`); await p.keyboard.press('KeyP'); await p.locator('#jog').waitFor(); await assenta(p); }
    await doisToques(450, 500); assert.equal(await jogando(p), false, 'passada a proteção, o botão Pausa pausa');
    // o relógio do navegador anda aos saltos: com ele parado, o dedo desce e o menu abre no mesmo instante, e o clique desse dedo não pode cair em Voltar
    await p.locator('#sai').tap(); await p.waitForTimeout(600); await p.evaluate(() => { const agora = performance.now(); performance.now = () => agora; }); await p.locator('.b .pausa').tap(); await p.waitForTimeout(300); assert.equal(await jogando(p), false, 'a pausa abriu e fechou sozinha'); return j;
  },
  async 'sala: o Esc larga o campo antes de voltar, e no link o P e as setas funcionam'() {
    const j = await jogador(), { p } = j; await entraNoJogo(p); await pausa(p); await aperta(p, 'KeyE'); for (const c of ['sln', 'slc']) { await p.locator('#' + c).focus(); await aperta(p, 'Escape'); assert.equal(await jogando(p), false, c); assert.notEqual(await foco(p), c); } await aperta(p, 'Escape'); assert.equal(await jogando(p), true);
    await pausa(p); await aperta(p, 'KeyE'); await p.locator('#sln').fill('Ana'); await p.locator('#slv').click(); await p.waitForFunction("document.getElementById('social').classList.contains('on')&&document.body.classList.contains('jogando')"); await pausa(p); await aperta(p, 'KeyE');
    await p.locator('#slk').focus(); await aperta(p, 'ArrowLeft'); assert.equal(await foco(p), 'sll'); await p.evaluate("document.getElementById('sll').setSelectionRange(0,0)"); await aperta(p, 'ArrowRight'); assert.equal(await foco(p), 'slk', 'a seta sai do link'); await p.locator('#sll').focus(); await aperta(p, 'KeyP'); assert.equal(await jogando(p), true, 'P no link'); return j;
  },
  async 'controle: o A que volta pro jogo não pula, e o Start com o mapa aberto só fecha o mapa'() {
    const j = await jogador({}, '&teste'), { p } = j, botao = (...l) => p.evaluate(l => aperta(...l), l), pulo = f => p.evaluate(async f => { const y = T.n(47); let m = 0; const fim = performance.now() + 1500, olha = setInterval(() => m = Math.max(m, T.n(47) - y), 8); if (f) await aperta(0); while (performance.now() < fim) await new Promise(r => setTimeout(r, 30)); clearInterval(olha); return m; }, f);
    await p.evaluate(async () => { T.e.jogo_estado(T.jogo, 1); window.PARADO = 0; await new Promise(r => setTimeout(r, 1500)); }); const solto = await pulo(true); assert.ok(solto > .3, `A no jogo só subiu ${solto}: o caso não prova nada`); await pausa(p); const voltou = await pulo(true); assert.equal(await jogando(p), true); assert.ok(voltou < .1, `pulou ${voltou.toFixed(2)} m ao voltar`);
    await aperta(p, 'KeyM'); const mapa = () => p.evaluate("document.body.classList.contains('mapa')"); assert.equal(await mapa(), true); await botao(9); assert.deepEqual([await mapa(), await jogando(p)], [false, true]); await botao(9); assert.equal(await jogando(p), false); return j;
  },
  async 'capa: a casca abre por cima e o Esc volta para o mesmo botão'() {
    const j = await jogador(), { p } = j; await assenta(p); assert.equal(await foco(p), 'play'); await p.locator('nav [data-tab=ops]').click(); assert.equal(await aba(p), 'ops'); assert.equal(await p.locator('.abas [data-tab=jog]').isVisible(), false); await aperta(p, 'ArrowRight', 'Escape', 'Escape');
    assert.equal(await aba(p), undefined); assert.equal(await p.evaluate('document.activeElement.dataset.tab'), 'ops'); await p.locator('nav [data-ir=a-creditos]').click(); assert.equal(await p.locator('#a-creditos').isVisible(), true); await aperta(p, 'Escape'); assert.equal(await p.evaluate('document.activeElement.dataset.ir'), 'a-creditos', 'dos Créditos volta para Créditos'); assert.equal(await p.locator('#play').isVisible(), true); return j;
  },
  async 'cover, keyboard: one focus from the notice to every screen and into the game'() {
    const j = await jogador({}, '', true), { p } = j, hints = () => p.locator('.pe .so-tecla').innerText().then(t => t.replace(/\s+/g, ' ')); await assenta(p); assert.equal(await foco(p), 'play'); assert.match(await hints(), /Aviso/);
    await aperta(p, 'ArrowDown'); assert.equal(await foco(p), 'amg'); await aperta(p, 'ArrowRight'); assert.equal(await foco(p), 'avisook'); await aperta(p, 'ArrowRight'); assert.equal(await foco(p), 'avisonao'); await aperta(p, 'ArrowLeft', 'ArrowLeft'); assert.equal(await foco(p), 'amg', 'back to the item it left');
    await aperta(p, 'ArrowUp', 'KeyD', 'Enter'); assert.deepEqual([await p.locator('#aviso').isVisible(), await foco(p)], [false, 'play'], 'answering the notice returns to Jogar'); assert.doesNotMatch(await hints(), /Aviso/);
    for (const [n, screen, sub] of [[1, 'sla'], [2, 'aju', 'a-pe'], [3, 'ops'], [4, 'aju', 'a-creditos']]) { for (let i = 0; i < n; i++) await aperta(p, 'KeyS'); await aperta(p, 'Enter'); assert.equal(await aba(p), screen); if (sub) assert.equal(await p.locator('#' + sub).isVisible(), true); for (let i = 0; i < 3 && await aba(p); i++) await aperta(p, 'Escape'); assert.equal(await aba(p), undefined); for (let i = 0; i < n; i++) await aperta(p, 'KeyW'); assert.equal(await foco(p), 'play'); }
    await aperta(p, 'Enter'); await p.waitForFunction("document.body.classList.contains('jogando')"); return j;
  },
  async 'cover, controller: notice, a screen and back, then into the game'() {
    const j = await jogador({}, '', true), { p } = j, press = async (...l) => { for (const i of l) await p.evaluate(i => aperta(i), i); }; await assenta(p); await press(15); assert.equal(await foco(p), 'avisook'); await press(14); assert.equal(await foco(p), 'play'); await press(15, 15, 0); assert.deepEqual([await p.locator('#aviso').isVisible(), await foco(p)], [false, 'play']);
    await press(13, 13, 13, 0); assert.equal(await aba(p), 'ops'); await press(1); assert.equal(await aba(p), undefined); assert.equal(await p.evaluate('document.activeElement.dataset.tab'), 'ops'); await press(12, 12, 12); assert.equal(await foco(p), 'play'); await press(0); await p.waitForFunction("document.body.classList.contains('jogando')"); return j;
  },
  async 'cover, touch: nothing is focused, and the tap opens the screen without choosing anything in it'() {
    const j = await jogador(TOQUE, '', true), { p } = j; await assenta(p); assert.equal(await foco(p), ''); await p.evaluate(() => { window.CLICKS = []; document.addEventListener('click', e => CLICKS.push(e.target.closest('button')?.textContent), true); });
    for (const [l, screen, chosen] of [['#amg', 'sla'], ['nav [data-ir=a-pe]', 'aju', 'a-pe'], ['nav [data-tab=ops]', 'ops', 'g-graficos'], ['nav [data-ir=a-creditos]', 'aju', 'a-creditos']]) {
      await p.evaluate('CLICKS.length=0'); await p.locator(l).tap(); await assenta(p); assert.equal(await p.evaluate('CLICKS.length'), 1, l); assert.equal(await aba(p), screen); if (chosen) assert.equal(await p.locator('#' + chosen).isVisible(), true); assert.equal(await foco(p), ''); await p.locator('#sai').tap(); await assenta(p); assert.equal(await aba(p), undefined, 'the cover stays open');
    }
    await p.locator('#avisook').tap(); assert.equal(await p.locator('#aviso').isVisible(), false); await p.locator('#play').tap(); await p.waitForFunction("document.body.classList.contains('jogando')"); return j;
  },
  async 'cover fits any window: whole, 44 px targets, legible text and nothing on top of anything'() {
    const bad = []; let last;
    for (const touch of [false, true]) { if (last) await last.cx.close(); const j = last = await jogador(touch ? TOQUE : {}, '', true), { p } = j;
      for (const [width, height] of touch ? [[844, 390], [667, 375], [568, 320]] : [[1280, 720], [960, 1080], [1024, 768], [1280, 1024], [2560, 1080], [844, 390], [667, 375], [700, 900], [600, 1000], [900, 600]]) for (const notice of [true, false]) {
        await p.setViewportSize({ width, height }); await p.evaluate(on => { document.getElementById('aviso').hidden = !on; }, notice); await p.waitForTimeout(80);
        const r = await p.evaluate(() => { const q = e => e.getBoundingClientRect(), l = [], name = e => e.id || e.textContent.trim().slice(0, 20) || e.getAttribute('class'), nav = document.querySelector('.mn nav');
          const parts = [...document.querySelectorAll('.mn .logo,.mn .estado,.mn nav button,#aviso,.pe>span:not(:empty)')].filter(e => q(e).width && getComputedStyle(e).visibility === 'visible'), hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
          for (const e of [...parts, ...document.querySelectorAll('#aviso :is(p,button)')]) { const x = q(e); if (!x.width) continue; if (x.left < 0 || x.top < 0 || x.right > innerWidth + .5 || x.bottom > innerHeight + .5) l.push(`${name(e)} cut off`); for (const o of parts) if (o !== e && !o.contains(e) && hit(x, q(o))) l.push(`${name(e)} over ${name(o)}`); if (e.matches('button') && (x.height < 43.9 || x.width < 43.9)) l.push(`${name(e)}: ${x.width.toFixed(1)}×${x.height.toFixed(1)}`); if (e.matches('button,#aviso p') && parseFloat(getComputedStyle(e).fontSize) < 14) l.push(`${name(e)}: small text`); }
          if (nav.scrollHeight > nav.clientHeight + 1) l.push('the list scrolls'); return [...new Set(l)]; });
        if (r.length) bad.push(`${width}×${height}${touch ? ' touch' : ''}${notice ? ' with notice' : ''}: ${r.join(', ')}`);
      }
    } assert.deepEqual(bad, []); return last;
  },
};
setTimeout(() => { console.log('RUIM: passou de 5 minutos'); process.exit(1); }, 300e3).unref(); let ruins = 0; const so = process.argv[2], fila = Object.entries(CASOS).filter(([n]) => !so || n.includes(so));
await Promise.all([0, 1, 2].map(async () => { for (let c; c = fila.shift();) { const [nome, f] = c, t = Date.now(); try { const j = await f(); assert.deepEqual(j.quebras, []); await j.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 900)); } } }));
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Menu certo.'); process.exit(ruins ? 1 : 0);
