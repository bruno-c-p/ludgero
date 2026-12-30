// Confere o menu Opções no jogo de verdade: cada escolha chega à placa de vídeo, ao ritmo dos quadros ou ao som, fica depois de recarregar, e quem nunca abriu Opções vê o padrão de sempre.
import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), FOTOS = process.env.FOTOS;
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/sala/') return r.end('{"gtasl":1}'); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const TOQUE = { viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true };

// Anota o que o jogo pede à placa: lado das sombras, amostras das bordas, alcance da sombra, passadas de tela inteira e quadros, que são as voltas da tela em que ele desenhou. Malha não é pintada, que aqui não faz falta
const espia = () => {
  const V = window.V = { lados: [], amostras: [], inteiros: 0, alcance: 0, telas: 0, desenhos: 0, quadros: 0, ganhos: [], tique: f => { const n = V.desenhos; f(performance.now()); if (V.desenhos !== n) V.quadros++; } }, G = WebGL2RenderingContext.prototype, olha = (k, f) => { const o = G[k]; G[k] = function (...a) { f(...a); return o.apply(this, a); }; };
  olha('texStorage3D', (a, n, f, w) => f === 0x81A5 && V.lados.push(w)); olha('renderbufferStorageMultisample', (a, n, f, w) => w > 8 && V.amostras.push(n)); olha('blitFramebuffer', () => V.inteiros++);
  olha('uniform4fv', (l, d, o, n) => { if (n >= 264) V.alcance = Math.round(1 / Math.hypot(d[o + 72], d[o + 76], d[o + 80])); });
  const raf = requestAnimationFrame; window.requestAnimationFrame = f => raf(() => V.tique(f));
  const p = G.drawArrays; G.drawArrays = function (m, i, n) { V.desenhos++; if (n !== 3) return; V.telas++; return p.call(this, m, i, n); }; for (const k of ['drawElements', 'drawElementsInstanced', 'drawArraysInstanced']) G[k] = () => { V.desenhos++; };
  const x = G.getExtension; G.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); };
  const t = AudioParam.prototype.setTargetAtTime; AudioParam.prototype.setTargetAtTime = function (v, ...a) { V.ganhos.push(v); return t.call(this, v, ...a); };
};
async function jogador(mais = {}, antes = {}) {
  const cx = await b.newContext({ viewport: { width: 1000, height: 600 }, ...mais }), quebras = []; cx.setDefaultTimeout(+process.env.ESPERA || 60e3); await cx.addInitScript(espia);
  await cx.addInitScript(l => { if (sessionStorage.posto) return; sessionStorage.posto = 1; for (const [k, v] of Object.entries(l)) localStorage[k] = v; }, antes);
  await cx.routeWebSocket(/\/sala\//, w => w.onMessage(m => { if (m === '.') w.send('.'); else if (JSON.parse(m).t === 'oi') w.send(JSON.stringify({ t: 'ola', i: 1, n: JSON.parse(m).n, host: 1, pub: 0, g: [], h: 15, c: 0 })); }));
  const p = await cx.newPage(); p.on('pageerror', x => quebras.push(String(x))); return { cx, p, quebras };
}
const vai = (p, q) => p.goto(`http://127.0.0.1:${srv.address().port}/blood/${q}`);
const pronto = async p => { await p.waitForFunction('window.T?.jogo', null, { polling: 50 }); await p.evaluate(async () => { await T.pronto(); for (let i = 0; i < 40; i++) T.quadro(.02); }); };
const abre = async (p, q = '') => { await vai(p, '?teste&mudo' + q); await pronto(p); }, denovo = async p => { await p.reload(); await pronto(p); };
const opcoes = async p => { if (!await p.locator('#menu.on').count()) await p.keyboard.press('KeyP'); if (!await p.locator('#ops').isVisible()) await p.locator('[data-tab=ops]:visible').click(); };
const grupo = async (p, g) => { await opcoes(p); await p.locator(`[data-grupo=g-${g}]`).click(); };
const escolhe = async (p, op, v) => { await grupo(p, 'graficos'); const r = p.locator(`.stepper:has([data-op=${op}])`), l = await r.locator('.seg button:not([hidden])').evaluateAll(l => l.map(b => +b.dataset.v)), falta = l.indexOf(v) - l.indexOf(await marcado(p, op)); if (!falta) await r.locator('.on').click(); for (let i = 0; i < Math.abs(falta); i++) await r.locator(falta > 0 ? '.next' : '.prev').click(); assert.equal(await marcado(p, op), v, op); }, marcado = (p, op) => p.locator(`[data-op=${op}] .on`).getAttribute('data-v').then(Number);
const chave = async (p, k) => { await grupo(p, 'graficos'); await p.locator(`[data-efeito=${k}]`).click(); };
/** O que o jogo faz com as escolhas: o menor número de passadas de tela entre 40 quadros, girando a câmera e na chuva, já que céu e sombra entram só em alguns. Antes espera a chuva encher: enquanto ela sobe, o céu é refeito e soma uma passada em todo quadro. */
const ve = p => p.evaluate(async () => { T.e.jogo_estado(T.jogo, 1); T.e.jogo_tempo(T.jogo, 1, 15); let telas = 1e9; for (let i = 0; i < 440; i++) { T.e.jogo_olha(T.jogo, .06, 0); V.telas = 0; T.quadro(.03); if (i >= 400) telas = Math.min(telas, V.telas); if (i % 10 === 0) await new Promise(r => setTimeout(r)); } return { lado: V.lados.at(-1), amostras: V.amostras.at(-1), alcance: V.alcance, telas }; });
const opt = p => p.evaluate(() => JSON.parse(localStorage.gtasl_opt || '{}')), PADRAO = { limite: 0, sombra: 1, longe: 2 };
const menuNoPadrao = async p => { await opcoes(p); for (const [k, v] of Object.entries(PADRAO)) assert.equal(await marcado(p, k), v, k); assert.equal(await p.locator('#ops [data-q].on').getAttribute('data-q'), '1'); for (const c of await p.locator('[data-efeito]').all()) assert.equal(await c.isChecked(), true); assert.equal(await p.locator('#verfps').isChecked(), false); assert.equal(await p.locator('#volta').isHidden(), true); };

/** Fakes a slow phone: the frame clock waits longer the larger the canvas is, `pixelMs` at full resolution. The GPU is still the computer's, so this checks the wiring in the real page, not how much a phone gains. */
async function slowPhone(p, pixelMs = 32) {
  await p.addInitScript(ms => { window.PIXEL_MS = ms; window.requestAnimationFrame = f => setTimeout(() => V.tique(f), Math.max(8, 3 + PIXEL_MS * ((document.getElementById('tela')?.width || 0) / (window.FULL || 1e9)) ** 2)); }, pixelMs);
  const step = () => p.evaluate(() => document.getElementById('tela').width / FULL), play = async () => { await p.locator('#play:visible,#menu.pause #sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); };
  return { play,
    // A device nobody measured opens one step down, so the full size comes from opening once without the automatic quality
    async start(q) { const open = async q => { await vai(p, '?mudo&dobra=0' + q); await p.waitForFunction('window.READY', null, { polling: 200 }); }; await open(q + '&auto=0'); const full = await p.evaluate(() => document.getElementById('tela').width); await open(q); await p.evaluate(w => { window.FULL = w; }, full); await play(); },
    reaches: (want, what) => p.waitForFunction(w => Math.abs(document.getElementById('tela').width / FULL - w) < .01, want, { polling: 50, timeout: 40e3 }).catch(async () => assert.fail(`${what}: expected ${want}, stayed at ${await step()}`)),
    async stays(want, seconds, what) { for (let i = 0; i < seconds * 4; i++) { await p.waitForTimeout(250); const s = await step(); assert.ok(Math.abs(s - want) < .01, `${what}: ${s}`); } } };
}

const CASOS = {
  async 'computador: padrão de sempre, sombras e efeitos mudam na hora e ficam'() {
    const j = await jogador(), { p } = j; await abre(p); const era = await ve(p); assert.deepEqual([era.lado, era.alcance, era.amostras], [2048, 380, undefined]); await menuNoPadrao(p); assert.deepEqual(await opt(p), {});
    assert.equal(await p.locator('[data-op=bordas]').isVisible(), false, 'no computador não há suavização por amostras');
    for (const [v, lado] of [[2, 3072], [0, 1024]]) { await escolhe(p, 'sombra', v); assert.equal((await ve(p)).lado, lado); }
    for (const [v, alcance] of [[1, 220], [0, 120]]) { await escolhe(p, 'longe', v); assert.equal((await ve(p)).alcance, alcance); }
    let antes = (await ve(p)).telas; for (const [k, menos] of [['brilho', 11], ['cantos', 3], ['ar', 2], ['borrao', 3], ['reflexo', 1]]) { await chave(p, k); const n = (await ve(p)).telas; assert.ok(antes - n >= menos && antes - n <= menos + 1, `${k}: ${antes} para ${n} passadas`); antes = n; }
    await denovo(p); const depois = await ve(p); assert.deepEqual([depois.lado, depois.alcance, depois.telas], [1024, 120, antes]); await opcoes(p); assert.equal(await p.locator('[data-efeito]:checked').count(), 0);
    await p.locator('#volta button').click(); assert.deepEqual(await ve(p), { ...era, lado: 2048 }); await menuNoPadrao(p); await denovo(p); assert.deepEqual(await ve(p), era); return j;
  },
  async 'celular: bordas ao recarregar, sombra e brilho na hora'() {
    const j = await jogador(TOQUE), { p } = j; await abre(p); const era = await ve(p); assert.deepEqual([era.lado, era.alcance, era.amostras], [1536, 380, 2]); await menuNoPadrao(p); assert.equal(await marcado(p, 'bordas'), 2);
    assert.deepEqual(await p.locator('[data-efeito]').evaluateAll(l => l.filter(x => x.offsetParent).map(x => x.dataset.efeito)), ['brilho']);
    await chave(p, 'brilho'); assert.equal((await ve(p)).telas, era.telas - 7); await escolhe(p, 'sombra', 2); assert.equal((await ve(p)).lado, 2048);
    const aviso = () => p.locator('#recarrega').isVisible(), volta = () => p.locator('#volta').isVisible();
    await p.locator('#volta button').click(); await escolhe(p, 'bordas', 2); assert.deepEqual([await aviso(), await volta()], [false, false], 'escolher o que já é o padrão não pede nada'); await escolhe(p, 'bordas', 4); assert.equal(await aviso(), true); assert.equal((await ve(p)).amostras, 2); await denovo(p); assert.equal((await ve(p)).amostras, 4); assert.equal(await marcado(p, 'bordas'), 4);
    await grupo(p, 'graficos'); await p.locator('#volta button').click(); assert.equal(await marcado(p, 'bordas'), 2, 'voltar marca o padrão do aparelho, não o da abertura'); assert.equal(await aviso(), true); await escolhe(p, 'bordas', 4); assert.equal(await aviso(), false, 'voltou ao que está em uso');
    await abre(p, '&bordas=0'); assert.equal((await ve(p)).amostras, 0, 'o endereço vale também quando é 0'); await escolhe(p, 'bordas', 2); assert.equal(await aviso(), false, 'com o endereço mandando, recarregar não muda nada');
    await abre(p); await escolhe(p, 'bordas', 0); await denovo(p); assert.equal((await ve(p)).amostras, 0); await abre(p, '&bordas=4'); assert.equal((await ve(p)).amostras, 4, 'o endereço vale mais que a escolha'); return j;
  },
  async 'valor estragado cai no padrão, e queda tira as escolhas pesadas'() {
    const j = await jogador(TOQUE, { gtasl_opt: JSON.stringify({ q: 'x', esc: 'muito', sens: null, inv: 7, limite: 45, bordas: 16, sombra: 9, longe: '1', sem: -1, fps: {} }) }), { p } = j; await abre(p); const v = await ve(p); assert.deepEqual([v.lado, v.alcance, v.amostras], [1536, 380, 2]); await menuNoPadrao(p);
    await vai(p, 'nada'); await p.evaluate(() => { localStorage.gtasl_opt = JSON.stringify({ q: 2, bordas: 4, sombra: 2, longe: 0 }); localStorage.ludgero_blood_diario = JSON.stringify({ etapa: 'jogando', seg: 9, vezes: 1, versao: 'x' }); });
    await abre(p); const d = await ve(p); assert.deepEqual([d.lado, d.alcance, d.amostras], [1536, 120, 2]); return j;
  },
  async 'limite de quadros, FPS e volume, com o jogo correndo'() {
    const j = await jogador(), { p } = j;
    // Every turn is one refresh of a 143 Hz screen, 7 ms after the last, however long the machine took, and the GPU is never behind. Only the limit decides which refreshes draw.
    await p.addInitScript(() => { V.clock = 0; window.requestAnimationFrame = f => { V.clock ||= performance.now(); return setTimeout(() => V.tique(() => f(V.clock += 7)), 7); }; const G = WebGL2RenderingContext.prototype; G.getSyncParameter = () => G.SIGNALED; });
    const joga = async () => { await p.locator('#play:visible,#menu.pause #sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); }, ritmo = () => p.evaluate(async () => { const a = V.quadros, t = V.clock; while (V.clock < t + 1000) await new Promise(r => setTimeout(r, 7)); return (V.quadros - a) / (V.clock - t) * 1000; });
    await vai(p, ''); await p.waitForFunction('window.READY', null, { polling: 200 }); await joga(); const solto = await ritmo(); assert.equal(await p.locator('#fps').textContent(), '');
    await escolhe(p, 'limite', 30); await p.locator('#verfps').click(); await grupo(p, 'som'); await p.locator('[data-som=geral]').fill('0.5'); assert.ok(await p.evaluate(() => V.ganhos.some(v => Math.abs(v - .5 ** 1.6) < 1e-6)), 'o volume chega à saída de som');
    await joga(); const trinta = await ritmo(); assert.ok(trinta > 20 && trinta < 32, `limite de 30 deu ${trinta}`); assert.ok(solto > trinta * 1.5, `sem limite deu ${solto}`); assert.match(await p.locator('#fps').textContent(), /^[23]\d fps$/);
    await p.reload(); await p.waitForFunction('window.READY', null, { polling: 200 }); await joga(); const ainda = await ritmo(); assert.ok(ainda > 20 && ainda < 32, `depois de recarregar deu ${ainda}`); await p.waitForFunction("/fps/.test(document.getElementById('fps').textContent)"); await grupo(p, 'som'); assert.equal(await p.locator('[data-som=geral]').inputValue(), '0.5');
    await escolhe(p, 'limite', 60); await joga(); const sessenta = await ritmo(); assert.ok(sessenta > trinta && sessenta < 62, `limite de 60 deu ${sessenta}`);
    const contas = await p.evaluate(async () => { const u = performance.getEntriesByType('resource').find(x => /ajustes\.js/.test(x.name)).name, { ritmoDaTela } = await import(u), r = {}; for (const [tela, limite] of [[60, 30], [60, 60], [75, 60], [90, 60], [120, 30], [120, 60], [144, 60], [60, 0]]) { const vez = ritmoDaTela(); let n = 0; for (let i = 0; i < tela * 20; i++) if (vez(1000 + i * 1000 / tela, limite)) n++; r[`${tela}/${limite}`] = Math.round(n / 20); } return r; });
    assert.deepEqual(contas, { '60/30': 30, '60/60': 60, '75/60': 60, '90/60': 60, '120/30': 30, '120/60': 60, '144/60': 60, '60/0': 60 }); return j;
  },
  async 'no celular fraco, limite de 30 pinta 30 quadros inteiros, e tirar o limite traz o quadro dobrado de volta'() {
    const j = await jogador(TOQUE), { p } = j, dobrado = () => p.evaluate(() => !!document.body.dataset.dobra), joga = async () => { await p.locator('#play:visible,#menu.pause #sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); };
    const conta = () => p.evaluate(async () => { const q = V.quadros, i = V.inteiros, t = performance.now(); await new Promise(r => setTimeout(r, 3000)); const s = (performance.now() - t) / 1000; return { quadros: (V.quadros - q) / s, inteiros: (V.inteiros - i) / s }; });
    const metade = async nome => { let c; for (let k = 0; k < 8; k++) { c = await conta(); if (c.inteiros < c.quadros * .7) return; } assert.fail(`${nome}: ${JSON.stringify(c)}`); }, todos = async nome => { await p.waitForTimeout(1000); let c; for (let k = 0; k < 4 && !(c?.quadros > 20); k++) c = await conta(); assert.ok(c.quadros > 20 && c.quadros < 32 && c.inteiros > c.quadros * .95, `${nome}: ${JSON.stringify(c)}`); assert.equal(await dobrado(), false, nome); };
    await vai(p, '?mudo&fraco'); await p.waitForFunction('window.READY', null, { polling: 200 }); await joga(); await metade('sem limite, a placa fraca dobra');
    await escolhe(p, 'limite', 30); await joga(); await todos('30 no meio do jogo'); await p.reload(); await p.waitForFunction('window.READY', null, { polling: 200 }); await joga(); await todos('30 desde a abertura');
    await escolhe(p, 'limite', 0); await joga(); await metade('sem limite de novo'); return j;
  },
  async 'weak phone: resolution goes down by itself, and turning it off and on starts over'() {
    const j = await jogador(TOQUE), { p } = j, r = await slowPhone(p), toggle = async () => { await grupo(p, 'graficos'); await p.locator('#auto').click(); await r.play(); };
    await r.start('&fraco'); await r.reaches(.72, 'slow goes down'); await r.stays(.72, 5, 'the gain confirms the step'); await toggle(); assert.equal((await opt(p)).auto, 0); await r.reaches(1, 'off goes back to the chosen one'); await r.stays(1, 6, 'off does not go down');
    await toggle(); await r.reaches(.72, 'on again goes down again'); return j;
  },
  async 'weak phone: with room to spare, turning automatic resolution off and on keeps it sharp'() {
    const j = await jogador(TOQUE), { p } = j, r = await slowPhone(p), toggle = async () => { await grupo(p, 'graficos'); await p.locator('#auto').click(); await r.play(); };
    await r.start('&fraco'); await r.reaches(.85, 'slow goes down'); await r.reaches(.72, 'and down again'); await p.evaluate(() => { PIXEL_MS = 5; }); await toggle(); await toggle(); await r.reaches(1, 'back to full'); await r.stays(1, 7, 'holding 60 stays sharp'); return j;
  },
  async 'automatic quality: a limit of 30 is not slowness, ?auto=0 stays out, and a phone with a good GPU goes down too'() {
    const j = await jogador(TOQUE, { gtasl_opt: JSON.stringify({ limite: 30 }) }), { p } = j, r = await slowPhone(p, 5); await r.start('&fraco'); await r.reaches(1, 'a new device opens one step down and goes up'); await r.stays(1, 7, 'limit of 30');
    await escolhe(p, 'limite', 0); await p.addInitScript(() => { PIXEL_MS = 32; }); await r.start('&fraco&auto=0'); await r.stays(1, 7, '?auto=0');
    await r.start('&fraco=0'); await r.reaches(.72, 'good GPU'); await grupo(p, 'graficos'); assert.equal(await p.locator('#auto').isVisible(), true); return j;
  },
  async 'automatic quality on a computer: goes down when it misses the limit of 30, never past half the resolution, and comes back'() {
    const j = await jogador({}, { gtasl_opt: JSON.stringify({ limite: 30, esc: 80 }) }), { p } = j;
    // The scene shrinks inside a canvas that keeps its size, so the slow clock reads the size that ?fps shows. It counts simulated time, which runs faster than the real one, so a busy machine neither looks like a slow game nor runs out of time
    await p.addInitScript(() => { window.PIXEL_MS = 45; window.PAINTED = () => +(/ (\d+)×/.exec(document.body.textContent.match(/fps · \d+×/)?.[0] || '')?.[1] || 800); let clock = performance.now(); window.requestAnimationFrame = f => setTimeout(() => { clock += Math.max(12, 3 + PIXEL_MS * (PAINTED() / 800) ** 2); V.tique(() => f(clock)); }, 2); });
    const play = async () => { await p.locator('#play:visible,#menu.pause #sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); }, reaches = (w, what) => p.waitForFunction(w => PAINTED() === w, w, { polling: 100, timeout: 90e3 }).catch(async () => assert.fail(`${what}: expected ${w}, painted ${await p.evaluate(() => PAINTED())}`));
    const open = async () => { await vai(p, '?mudo&fps'); await p.waitForFunction('window.READY', null, { polling: 200 }); await play(); };
    await open(); await reaches(576, '72% of 80%'); await p.evaluate(() => { PIXEL_MS = 2; }); await reaches(800, 'back to the choice of the player');
    await p.evaluate(() => { localStorage.gtasl_opt = JSON.stringify({ limite: 30, esc: 60 }); }); await open(); await p.waitForTimeout(15e3); assert.ok(await p.evaluate(() => PAINTED()) >= 500, 'never below half'); return j;
  },
  async 'automatic quality is remembered: it survives a reload and a pause, with a keyboard and with a finger, and another option starts over'() {
    let j; for (const [device, settled] of [[{}, 576], [TOQUE, null]]) {
      if (j) await j.cx.close(); j = await jogador(device, { gtasl_opt: JSON.stringify({ limite: 30, ...device === TOQUE ? {} : { esc: 80 } }) }); const { p } = j;
      // Simulated time, and always slow: 45 ms at the size the player chose. The size painted comes from ?fps
      await p.addInitScript(() => { const size = () => +(/ (\d+)×/.exec(document.body.textContent.match(/fps · \d+×/)?.[0] || '')?.[1] || 0); window.PAINTED = size; let clock = performance.now(), full = +localStorage.full || 0; window.requestAnimationFrame = f => setTimeout(() => { full = Math.max(full, size()); if (full) localStorage.full = full; clock += 3 + 45 * (full && size() ? size() / full : 1) ** 2; V.tique(() => f(clock)); }, 2); });
      const play = async () => { await p.locator('#play:visible,#menu.pause #sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); }, open = async () => { await vai(p, '?mudo&fps&dobra=0'); await p.waitForFunction('window.READY', null, { polling: 200 }); await play(); await p.waitForFunction('PAINTED()'); }, saved = () => p.evaluate(() => JSON.parse(localStorage.gtasl_auto || 'null')), painted = () => p.evaluate(() => PAINTED());
      await open(); await p.waitForFunction(() => JSON.parse(localStorage.gtasl_auto || 'null')?.step >= 2, null, { polling: 100, timeout: 60e3 }); const low = await painted(), was = await saved(); if (settled) assert.equal(low, settled);
      await p.keyboard.press('KeyP'); await p.waitForTimeout(1500); await play(); await p.waitForTimeout(800); assert.equal(await painted(), low, 'a pause changes nothing'); assert.equal((await opt(p)).q, undefined, 'the choice of the player is not touched');
      await open(); assert.equal(await painted(), low, 'opens where it settled'); assert.equal((await saved()).key, was.key);
      await p.evaluate(() => { const o = JSON.parse(localStorage.gtasl_opt); localStorage.gtasl_opt = JSON.stringify({ ...o, longe: 0 }); }); await open(); assert.ok(await painted() > low, 'another option: the saved step does not count');
    } return j;
  },
  async 'Leve on a computer opens with the light drawing, and the menu says when it needs a reload'() {
    const j = await jogador(), { p } = j, light = () => p.evaluate(() => window.PLACA().includes('luz curta')), note = () => p.locator('#recarrega').isVisible(), level = async q => { await grupo(p, 'graficos'); const r = p.locator('.stepper:has([data-q])'); for (let at; (at = +await r.locator('.on').getAttribute('data-q')) !== q;) await r.locator(at < q ? '.next' : '.prev').click(); };
    await abre(p); assert.equal(await light(), false); await grupo(p, 'graficos'); assert.equal(await note(), false); await level(0); assert.equal(await note(), true); await denovo(p); assert.equal(await light(), true); assert.equal(await p.evaluate(() => document.body.classList.contains('dedo')), false, 'no touch controls');
    await grupo(p, 'graficos'); assert.equal(await note(), false); await level(2); assert.equal(await note(), true); await denovo(p); assert.equal(await light(), false); return j;
  },
  async 'Ultra Leve: opens on a computer and on a phone, keeps the controls of each, and stays after a reload'() {
    let j; for (const [device, touch] of [[{}, false], [TOQUE, true]]) {
      if (j) await j.cx.close(); j = await jogador(device, { gtasl_opt: JSON.stringify({ q: -1 }) }); const { p } = j; await p.addInitScript(() => { window.MATTE = 0; const P = WebGL2RenderingContext.prototype, f = P.shaderSource; P.shaderSource = function (s, t) { if (t.includes('#define ULTRA')) MATTE++; return f.call(this, s, t); }; }); await abre(p); const look = () => p.evaluate(() => [window.PLACA().includes('ultra leve') && MATTE > 50, document.body.classList.contains('dedo')]);
      assert.deepEqual(await look(), [true, touch]); await grupo(p, 'graficos'); assert.equal(await p.locator('#ops [data-q].on').getAttribute('data-q'), '-1'); assert.equal(await p.locator('#recarrega').isVisible(), false);
      await denovo(p); assert.deepEqual(await look(), [true, touch]); assert.equal((await opt(p)).q, -1);
    } return j;
  },
  async 'o menu cabe na tela em cada grupo, com alvo de toque grande'() {
    let j; for (const [n, tela] of [['computador', { viewport: { width: 1440, height: 810 } }], ['celular', TOQUE], ['celular-em-pe', { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }]]) {
      if (j) await j.cx.close(); j = await jogador(tela); const { p } = j; await vai(p, '?mudo'); await p.locator('#menu.on').waitFor();
      for (const g of ['graficos', 'controles', 'som', 'privacidade']) {
        await grupo(p, g); await p.waitForTimeout(300); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `${n}-${g}.png`) });
        const r = await p.evaluate(() => { const c = document.querySelector('#ops .corpo'), l = [...document.querySelectorAll('#ops button,#ops input')].filter(x => x.offsetParent && x.id !== 'bmk'), q = c.getBoundingClientRect(); return { fora: q.left < 0 || q.right > innerWidth + 1 || c.scrollWidth > c.clientWidth + 1, cortado: l.filter(x => { const t = x.querySelector('span'); return t && t.scrollWidth > t.clientWidth + 1; }).map(x => x.textContent), baixo: Math.min(...l.filter(x => x.dataset.v || x.dataset.grupo).map(x => x.getBoundingClientRect().height)) }; });
        assert.equal(r.fora, false, `${n} ${g}`); assert.deepEqual(r.cortado, [], `${n} ${g}`); if (tela.hasTouch) assert.ok(r.baixo >= 43.9, `${n} ${g}: botão de ${r.baixo} px`);
      }
      if (FOTOS) { await grupo(p, 'graficos'); await p.evaluate(() => { document.querySelector('#ops .corpo').scrollTop = 1e4; }); await p.screenshot({ path: path.join(FOTOS, `${n}-graficos-fim.png`) }); }
    } return j;
  },
};
setTimeout(() => { console.log('RUIM: passou de 5 minutos'); process.exit(1); }, 300e3).unref(); let ruins = 0; const so = process.argv[2], fila = Object.entries(CASOS).filter(([n]) => !so || n.includes(so));
await Promise.all([0, 1, 2].map(async () => { for (let c; c = fila.shift();) { const [nome, f] = c, t = Date.now(); try { const j = await f(); assert.deepEqual(j.quebras, []); await j.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 700)); } } }));
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Opções certas.'); process.exit(ruins ? 1 : 0);
