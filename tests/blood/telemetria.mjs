// Confere o caminho inteiro: game/blood/telemetria.js numa página vazia, o servidor local e abas que caem de verdade. --jogo abre também o jogo, pequeno e sem desenhar.
import { spawn } from 'child_process'; import assert from 'assert/strict'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), SERVIDOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../servidor'), PORTA = 8795, BASE = `http://localhost:${PORTA}`, PASTA = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-tel-')), dorme = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(PORTA), '--persist-to', PASTA, '--var', 'TELEMETRIA_CHAVE:local'], { cwd: SERVIDOR, stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
const fecha = () => { try { process.kill(-srv.pid); } catch { } fs.rmSync(PASTA, { recursive: true, force: true }); }; process.on('exit', fecha); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
for (let i = 0; ; i++) { if (await fetch(BASE + '/sala/').then(r => r.ok, () => false)) break; if (i > 160) throw new Error('o servidor não abriu: rode npm ci em servidor/'); await dorme(250); }
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });

const PAGINA = '<!doctype html><title>x</title><script type="module">import { startTelemetry } from "/blood/telemetria.js"; const v = new URLSearchParams(location.search).get("v"); window.tel = startTelemetry({ version: v, readState: () => ({ etapa: "jogando", fase: 4, aparelho: "computador", q: 1, fps: 58.6, baixo: 31, wasm: 210.4 }) }); addEventListener("error", e => tel.erro(e)); addEventListener("unhandledrejection", e => tel.erro(e)); window.PRONTA = 1;</script>';
const guardados = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ludgero_tel_') && !k.startsWith('ludgero_tel_s_')).map(k => k.slice(0, 14)).sort());
const vistas = async (p, n) => { for (let i = 0; i < 60; i++) { if ((await guardados(p)).filter(k => k === 'ludgero_tel_v_').length === n) return; await dorme(50); } assert.fail(`esperava ${n} vistas, há ${await guardados(p)}`); };
let nv = 0; const VERSION = /src="ponte\.js\?v=(\w*)"/.exec(fs.readFileSync(path.join(SERVIDOR, '../game/blood/index.html'), 'utf8'))[1]; // empty until the site is published
async function cenario(prepara) {
  const v = (++nv).toString(16).padStart(12, '0'), cx = await b.newContext({ viewport: { width: 160, height: 90 } }), pedidos = [], todos = [], quebras = []; cx.setDefaultTimeout(10e3);
  await cx.route(u => u.pathname === '/blood/leve.html', r => r.fulfill({ contentType: 'text/html', body: PAGINA })); await prepara?.(cx);
  cx.on('request', q => { if (!q.url().includes('/telemetria/')) return; todos.push(q); if (JSON.parse(q.postData()).eventos?.length) pedidos.push(q); });
  const abre = async () => { const p = await cx.newPage(); p.on('pageerror', x => quebras.push(String(x))); await p.goto(`${BASE}/blood/leve.html?v=${v}&sala=sala-secreta`); await p.waitForFunction('window.PRONTA'); return p; };
  const cai = async p => { const caiu = new Promise(ok => p.on('crash', ok)); p.goto('chrome://crash').catch(() => { }); await caiu; await p.close().catch(() => { }); };
  const chegaram = async () => (await (await fetch(BASE + '/telemetria/resumo?dias=14', { headers: { Authorization: 'Bearer local' } })).json()).grupos.filter(g => g.versao === v);
  const espera = async n => { let g; for (let i = 0; i < 100; i++) { g = await chegaram(); if (g.reduce((a, x) => a + x.vezes, 0) >= n) break; await dorme(100); } await dorme(300); g = await chegaram(); assert.equal(g.reduce((a, x) => a + x.vezes, 0), n, JSON.stringify(g)); return g; };
  return { cx, v, abre, cai, espera, pedidos, todos, quebras };
}
const deNos = (p, linha) => p.evaluate(l => { const x = new TypeError('Falhou para fulano@exemplo.test em https://exemplo.test/?chave=abc'); x.stack = `TypeError: ${x.message}\n    at f (${location.origin}/blood/ponte.js?v=abc:${l}:9)`; dispatchEvent(new ErrorEvent('error', { error: x, message: x.message })); }, linha);

const CASOS = {
  async 'erro de JS chega uma vez, sem mensagem, endereço nem identificador que ligue um evento a outro'() {
    const c = await cenario(), p = await c.abre(); for (let i = 0; i < 5; i++) await deNos(p, 12); await deNos(p, 13); const g = await c.espera(2); assert.deepEqual(g.map(x => [x.situacao, x.erro, x.onde, x.etapa, x.mediana.fps, x.mediana.wasm]).sort(), [['erro', 'TypeError', 'ponte.js:12', 'jogando', 59, 210], ['erro', 'TypeError', 'ponte.js:13', 'jogando', 59, 210]]);
    const corpos = c.pedidos.map(q => q.postData()).join(); assert.doesNotMatch(corpos, /fulano|exemplo|chave|secreta|localhost|Mozilla/); for (const q of c.pedidos) { const h = await q.allHeaders(); assert.equal(h.referer, undefined); assert.equal(h.cookie, undefined); }
    const ids = [...new Set(c.pedidos.flatMap(q => JSON.parse(q.postData()).eventos.map(e => e.id)))]; assert.equal(ids.length, 2); return c;
  },
  async 'defeito do WASM é falha confirmada e não vira também possível encerramento'() {
    const c = await cenario(), p = await c.abre(); await p.evaluate(() => { const m = new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 7, 5, 1, 1, 102, 0, 0, 10, 5, 1, 3, 0, 0, 11]))); try { m.exports.f(); } catch (x) { tel.parou(x, [3, 77]); setTimeout(() => { throw x; }); } });
    const [g] = await c.espera(1); assert.deepEqual([g.tipo, g.situacao, g.erro, g.motivo, g.onde, g.trap, g.expr], ['wasm', 'confirmada', 'RuntimeError', 'inalcancavel', 'jogo.wasm:0', 3, 77]); await c.cai(p); const q = await c.abre(); await vistas(q, 1); await c.espera(1); c.quebras.length = 0; return c;
  },
  async 'pilha funda do WASM chega com as quatro funções de dentro, da que parou para fora'() {
    const c = await cenario(), p = await c.abre(); await p.evaluate(() => { const m = new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 7, 6, 0, 0, 0, 0, 0, 0, 7, 5, 1, 1, 102, 0, 5, 10, 30, 6, 3, 0, 0, 11, 4, 0, 16, 0, 11, 4, 0, 16, 1, 11, 4, 0, 16, 2, 11, 4, 0, 16, 3, 11, 4, 0, 16, 4, 11]))); try { m.exports.f(); } catch (x) { tel.parou(x); } });
    const [g] = await c.espera(1); assert.deepEqual([g.tipo, g.situacao, g.motivo, g.onde], ['wasm', 'confirmada', 'inalcancavel', 'jogo.wasm:0<1<2<3']); return c;
  },
  async 'erro de extensão do navegador ou de outro site é ignorado'() {
    const c = await cenario(), p = await c.abre(); await p.evaluate(() => { const x = new Error('a'); x.stack = 'Error: a\n    at chrome-extension://abcdef/content.js:1:2'; dispatchEvent(new ErrorEvent('error', { error: x, filename: 'chrome-extension://abcdef/content.js' })); dispatchEvent(new ErrorEvent('error', { message: 'Script error.' })); }); await dorme(500); assert.equal(c.pedidos.length, 0); return c;
  },
  async 'fechar, recarregar e sair da página não contam'() {
    const c = await cenario(); let p = await c.abre(); await vistas(p, 1); await p.reload(); await p.waitForFunction('window.PRONTA'); await vistas(p, 1); await p.goto(BASE + '/licenca-que-nao-existe'); assert.deepEqual(await guardados(p), []); await p.close(); p = await c.abre(); await vistas(p, 1); await p.close({ runBeforeUnload: true }); p = await c.abre(); await vistas(p, 1); await dorme(500); assert.equal(c.pedidos.length, 0); return c;
  },
  async 'aba que cai é anotada na reabertura, uma vez, mesmo com duas abas abrindo juntas'() {
    const c = await cenario(), p = await c.abre(); await vistas(p, 1); await c.cai(p); const l = await Promise.all([c.abre(), c.abre()]); const [g] = await c.espera(1); assert.deepEqual([g.tipo, g.situacao, g.etapa, g.fase, g.mediana.fps], ['encerrou', 'possivel', 'jogando', 4, 59]); await vistas(l[0], 2); return c;
  },
  async 'abrir outra aba não acusa a que continua aberta'() {
    const c = await cenario(), a = await c.abre(); await vistas(a, 1); const d = await c.abre(); await vistas(d, 2); await dorme(500); assert.equal(c.pedidos.length, 0); await c.cai(d); await c.abre(); const [g] = await c.espera(1); assert.equal(g.tipo, 'encerrou'); await vistas(a, 2); return c;
  },
  async 'aba escondida que o sistema fecha não conta, e a que voltou conta de novo'() {
    const c = await cenario(), mostra = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'hidden', { value: !v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('visibilitychange')); }, v); let p = await c.abre(); await vistas(p, 1); await mostra(p, false); await vistas(p, 0); await c.cai(p); p = await c.abre(); await vistas(p, 1); await dorme(400); assert.equal(c.pedidos.length, 0);
    await mostra(p, false); await vistas(p, 0); await mostra(p, true); await vistas(p, 1); await c.cai(p); await c.abre(); await c.espera(1); return c;
  },
  async 'sem internet o evento espera e vai uma vez quando ela volta'() {
    const c = await cenario(), p = await c.abre(); await c.cx.setOffline(true); await deNos(p, 20); await dorme(500); assert.equal(c.pedidos.length, 0); assert.ok((await guardados(p)).includes('ludgero_tel_e_')); await c.cx.setOffline(false); await c.espera(1); assert.ok(!(await guardados(p)).includes('ludgero_tel_e_')); return c;
  },
  async 'servidor com defeito guarda para depois, sem insistir'() {
    let ruim = true; const c = await cenario(cx => cx.route('**/telemetria/eventos', r => ruim ? r.fulfill({ status: 500 }) : r.continue())), p = await c.abre(); await deNos(p, 21); await dorme(1500); assert.equal(c.pedidos.length, 1); ruim = false; await c.abre(); await c.espera(1); return c;
  },
  async 'servidor sem telemetria apaga a fila e não é mais chamado'() {
    const c = await cenario(cx => cx.route('**/telemetria/eventos', r => r.fulfill({ status: 404 }))), p = await c.abre(); await deNos(p, 22); await dorme(500); await deNos(p, 23); await dorme(500); assert.equal(c.todos.length, 1); return c;
  },
  async 'a fila tem teto e a página tem limite de eventos'() {
    const c = await cenario(cx => cx.route('**/telemetria/eventos', r => r.fulfill({ status: 503 }))); let p; for (let k = 0; k < 5; k++) { p = await c.abre(); for (let i = 0; i < 30; i++) await deNos(p, 100 * k + i); await dorme(150); const n = (await guardados(p)).filter(x => x === 'ludgero_tel_e_').length; assert.equal(n, Math.min(20, 6 * (k + 1))); await p.close({ runBeforeUnload: true }); } return c;
  },
  async 'armazenamento cheio, proibido ou estragado não derruba a página'() {
    const cheio = await cenario(cx => cx.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }; })), a = await cheio.abre(); await deNos(a, 30); await a.evaluate(() => { tel.parou(new Error('x')); tel.perdeu(false); }); assert.deepEqual(cheio.quebras, []); await cheio.cx.close();
    const proibido = await cenario(cx => cx.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('não', 'SecurityError'); } }))), d = await proibido.abre(); await deNos(d, 31); await d.evaluate(() => { tel.parou(null); tel.perdeu(true); }); await dorme(300); assert.equal(proibido.pedidos.length, 0); assert.deepEqual(proibido.quebras, []); await proibido.cx.close();
    const c = await cenario(cx => cx.addInitScript(() => { if (!sessionStorage.foi) { sessionStorage.foi = 1; localStorage.ludgero_tel_v_x = '{'; localStorage.ludgero_tel_e_y = 'null'; } })), p = await c.abre(); await vistas(p, 1); await deNos(p, 32); await c.espera(1); assert.deepEqual(await guardados(p), ['ludgero_tel_v_']); return c;
  },
  async 'navegador sem travas só acusa a aba calada há mais de um minuto'() {
    const c = await cenario(cx => cx.addInitScript(() => { delete Navigator.prototype.locks; })); let p = await c.abre(); await vistas(p, 1); await c.cai(p); p = await c.abre(); await vistas(p, 2); assert.equal(c.pedidos.length, 0); await p.evaluate(() => { for (const k of Object.keys(localStorage)) { const d = JSON.parse(localStorage[k]); d.em -= 61e3; localStorage[k] = JSON.stringify(d); } }); await c.cai(p); await c.abre(); await c.espera(2); return c;
  },
};
if (process.argv.includes('--jogo')) CASOS['no jogo: nada com a coleta desligada, defeito do WASM e placa perdida chegam'] = async () => {
  const mudo = cx => cx.addInitScript(() => { const P = WebGL2RenderingContext.prototype; for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) P[k] = () => { }; const x = P.getExtension; P.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); }; });
  const escolhe = v => async cx => { await mudo(cx); await cx.addInitScript(v => localStorage.gtasl_telemetria = v, v); }, c = await cenario(escolhe('1')), sem = await cenario(escolhe('0'));
  const jogo = async (c, q) => { const p = await c.cx.newPage(); await p.goto(`${BASE}/blood/?teste&mudo${q}`); await p.waitForFunction('window.T?.jogo', null, { timeout: 120000 }); await p.evaluate('T.pronto()'); return p; };
  const resumo = async () => (await (await fetch(BASE + '/telemetria/resumo?dias=14', { headers: { Authorization: 'Bearer local' } })).json()).grupos.filter(g => !g.versao.startsWith('0000000')), ate = async (tipo, situacao) => { for (let i = 0; i < 100; i++) { const g = (await resumo()).find(g => g.tipo === tipo && g.situacao === situacao); if (g) return g; await dorme(100); } assert.fail('não chegou ' + tipo); };
  await Promise.all([
    (async () => { const p = await jogo(sem, ''); assert.deepEqual(await guardados(p), []); assert.equal(sem.todos.length, 0); assert.equal(await p.evaluate(() => performance.getEntriesByType('resource').some(r => /telemetria/.test(r.name))), false); await sem.cx.close(); })(),
    (async () => { const p = await jogo(c, ''); await p.evaluate(() => { setTimeout(() => { T.quadro(.03); T.quadro(.03); new Uint8Array(T.e.memory.buffer).fill(255, 1 << 20); T.quadro(.03); }); }); const g = await ate('wasm', 'confirmada'); console.log('    ' + JSON.stringify(g)); assert.equal(g.versao, VERSION); assert.match(g.onde, /^jogo\.wasm:\d+(<\d+){0,3}$/); assert.ok(g.mediana.wasm > 0); await p.close({ runBeforeUnload: true }); })(),
  ]);
  const p = await jogo(c, '&toque'); await p.evaluate(() => { const m = T.e.memory.buffer, era = new Uint8Array(m).slice(); new Uint8Array(m).fill(255, 1 << 20); setTimeout(() => { try { T.n(T.GAME.placeReady); } finally { new Uint8Array(m).set(era); } }); }); await ate('wasm', 'erro');
  await p.evaluate(() => { T.gl.getExtension('WEBGL_lose_context').loseContext(); }); const g = await ate('placa', 'confirmada'); console.log('    ' + JSON.stringify(g)); assert.equal(g.aparelho, 'toque'); assert.ok(g.mediana.placa > 0 && g.mediana.pico >= g.mediana.placa); await p.close();
  assert.equal((await resumo()).some(g => g.tipo === 'encerrou'), false); return c;
};
setTimeout(() => { console.log('RUIM: passou de 2 minutos'); process.exit(1); }, 120e3).unref(); let ruins = 0; const so = process.argv.slice(2).find(a => !a.startsWith('--'));
for (const [nome, f] of Object.entries(CASOS)) { if (so && !nome.includes(so)) continue; const t = Date.now(); try { const c = await f(); assert.deepEqual(c.quebras, []); await c.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 900)); } }
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Telemetria certa.'); process.exit(ruins ? 1 : 0);
