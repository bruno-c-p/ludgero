// Confere a taxa de sessões com falha no caminho inteiro: game/blood/telemetria.js numa página vazia, o servidor local e abas que caem de verdade.
import { spawn } from 'child_process'; import assert from 'assert/strict'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), SERVIDOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../servidor'), PORTA = 8794, BASE = `http://localhost:${PORTA}`, PASTA = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-ses-')), dorme = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(PORTA), '--persist-to', PASTA, '--var', 'TELEMETRIA_CHAVE:local'], { cwd: SERVIDOR, stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
const fecha = () => { try { process.kill(-srv.pid); } catch { } fs.rmSync(PASTA, { recursive: true, force: true }); }; process.on('exit', fecha); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
for (let i = 0; ; i++) { if (await fetch(BASE + '/sala/').then(r => r.ok, () => false)) break; if (i > 160) throw new Error('o servidor não abriu: rode npm ci em servidor/'); await dorme(250); }
const b = await chromium.launch(), DIA = 864e5, dia = t => new Date(t).toISOString().slice(0, 10);

const PAGINA = '<!doctype html><title>x</title><script type="module">import { startTelemetry } from "/blood/telemetria.js"; const q = new URLSearchParams(location.search); window.tel = startTelemetry({ version: q.get("v"), readState: () => ({ etapa: "jogando", fase: 4, aparelho: "computador", q: 1 }), environment: JSON.parse(q.get("a") || "{}") }); window.PRONTA = 1;</script>';
const fila = (p, tipo) => p.evaluate(t => Object.keys(localStorage).filter(k => k.startsWith('ludgero_tel_' + t)).length, tipo);
const ate = async (p, tipo, n) => { for (let i = 0; i < 100; i++) { if (await fila(p, tipo) === n) return; await dorme(50); } assert.fail(`esperava ${n} em ${tipo}, há ${await fila(p, tipo)}`); };
const mostra = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'hidden', { value: !v, configurable: true }); dispatchEvent(new Event('visibilitychange')); }, v);
let nv = 0;
async function cenario(prepara) {
  const A = `a${(++nv).toString(16).padStart(11, '0')}`, B = `b${A.slice(1)}`, cx = await b.newContext({ viewport: { width: 160, height: 90 } }), pedidos = [], quebras = []; cx.setDefaultTimeout(10e3);
  await cx.route(u => u.pathname === '/blood/leve.html', r => r.fulfill({ contentType: 'text/html', body: PAGINA })); await prepara?.(cx); cx.on('request', q => { if (q.url().includes('/telemetria/')) pedidos.push(JSON.parse(q.postData())); });
  const abre = async (v = A, mais = '') => { const p = await cx.newPage(); p.on('pageerror', x => quebras.push(String(x))); await p.goto(`${BASE}/blood/leve.html?v=${v}${mais}`); await p.waitForFunction('window.PRONTA'); return p; };
  const cai = async p => { await ate(p, 'v_', 1); const caiu = new Promise(ok => p.on('crash', ok)); p.goto('chrome://crash').catch(() => { }); await caiu; await p.close().catch(() => { }); };
  const serie = async () => (await (await fetch(BASE + '/telemetria/resumo?dias=14', { headers: { Authorization: 'Bearer local' } })).json()).serie.filter(l => [A, B].includes(l.versao)).map(l => [l.dia, l.versao[0], l.sessoes, l.confirmadas, l.possiveis]);
  const espera = async (...l) => { let s; l.sort(); for (let i = 0; i < 100; i++) { s = (await serie()).sort(); if (JSON.stringify(s) === JSON.stringify(l)) break; await dorme(100); } await dorme(400); assert.deepEqual((await serie()).sort(), l); };
  return { cx, B, abre, cai, espera, pedidos, quebras };
}
const HOJE = () => dia(Date.now()), sai = async p => { const foi = p.waitForEvent('close'); await p.close({ runBeforeUnload: true }); await foi; };

const CASOS = {
  async 'cada abertura conta uma sessão sem falha, com número novo que some da página depois de enviado'() {
    const c = await cenario(), p = await c.abre(); await c.espera([HOJE(), 'a', 1, 0, 0]); await p.reload(); await p.waitForFunction('window.PRONTA'); await c.espera([HOJE(), 'a', 2, 0, 0]); await ate(p, 's_', 0);
    const ids = c.pedidos.flatMap(m => m.sessoes.map(s => s.id)); assert.equal(new Set(ids).size, 2); for (const i of ids) assert.match(i, /^[0-9a-f]{32}$/); await sai(p); return c;
  },
  async 'esconder e voltar é a mesma sessão, e página que nunca apareceu não conta'() {
    const c = await cenario(), p = await c.abre(); for (let i = 0; i < 3; i++) { await mostra(p, false); await ate(p, 'v_', 0); await mostra(p, true); await ate(p, 'v_', 1); } await c.espera([HOJE(), 'a', 1, 0, 0]);
    const d = await cenario(cx => cx.addInitScript(() => Object.defineProperty(document, 'hidden', { value: true, configurable: true }))), q = await d.abre(); await dorme(500); assert.equal(d.pedidos.length, 0); await mostra(q, true); await d.espera([HOJE(), 'a', 1, 0, 0]); await d.cx.close(); return c;
  },
  async 'queda achada na reabertura é da sessão que caiu, não da que reabriu, mesmo com duas abas juntas'() {
    const c = await cenario(); await c.cai(await c.abre()); await Promise.all([c.abre(c.B), c.abre(c.B)]); await c.espera([HOJE(), 'a', 1, 0, 1], [HOJE(), 'b', 2, 0, 0]); return c;
  },
  async 'falha sem internet fica guardada e chega à sessão certa quando outra página abre'() {
    const c = await cenario(), p = await c.abre(); await c.espera([HOJE(), 'a', 1, 0, 0]); await c.cx.setOffline(true); await p.evaluate(() => tel.parou(new Error('x'))); await dorme(300); assert.equal(await fila(p, 'e_'), 1); await sai(p); await c.cx.setOffline(false); await c.abre(c.B); await c.espera([HOJE(), 'a', 1, 1, 0], [HOJE(), 'b', 1, 0, 0]); return c;
  },
  async 'início e queda guardados de um dia para o outro ficam no dia do início'() {
    let fora = true; const c = await cenario(cx => cx.route('**/telemetria/eventos', r => fora ? r.abort() : r.continue())), p = await c.abre(); await c.cai(p); const q = await c.cx.newPage(); await q.goto(BASE + '/nada');
    const era = await q.evaluate(d => { for (const k of Object.keys(localStorage)) { const x = JSON.parse(localStorage[k]); x.em -= 2 * d; if (x.sessao) x.sessao.em -= 2 * d; localStorage[k] = JSON.stringify(x); } return Object.keys(localStorage).length; }, DIA); assert.equal(era, 2);
    fora = false; await c.abre(c.B); await c.espera([dia(Date.now() - 2 * DIA), 'a', 1, 0, 1], [HOJE(), 'b', 1, 0, 0]); return c;
  },
  async 'resposta perdida faz mandar de novo, e a sessão continua uma só'() {
    let perde = true; const c = await cenario(cx => cx.route('**/telemetria/eventos', async r => { if (!perde) return r.continue(); await r.fetch(); await r.abort(); })), p = await c.abre(); await c.espera([HOJE(), 'a', 1, 0, 0]); await p.evaluate(() => tel.perdeu(false)); await c.espera([HOJE(), 'a', 1, 1, 0]); assert.ok(await fila(p, 's_') === 1 && await fila(p, 'e_') === 1);
    perde = false; await sai(p); const q = await c.abre(c.B); await c.espera([HOJE(), 'a', 1, 1, 0], [HOJE(), 'b', 1, 0, 0]); await ate(q, 'e_', 0); await ate(q, 's_', 0); return c;
  },
  async 'evento guardado pela versão anterior ainda chega, sem contar sessão'() {
    const c = await cenario(cx => cx.addInitScript(() => { if (sessionStorage.foi) return; sessionStorage.foi = 1; const id = 'f'.repeat(32); localStorage['ludgero_tel_e_' + id] = JSON.stringify({ id, tipo: 'encerrou', versao: 'c00000000000', parou: 0, etapa: 'jogando', fase: 4, seg: 9, aparelho: null, q: 1, erro: null, motivo: null, onde: null, trap: null, expr: null, fps: null, baixo: null, wasm: null, heap: null, placa: null, pico: null, em: Date.now() }); }));
    await c.abre(); await c.espera([HOJE(), 'a', 1, 0, 0]); const m = await (await fetch(BASE + '/telemetria/resumo?dias=14', { headers: { Authorization: 'Bearer local' } })).json(); assert.equal(m.grupos.find(g => g.versao === 'c00000000000').vezes, 1); assert.ok(!m.serie.some(l => l.versao === 'c00000000000')); return c;
  },
  async 'o ambiente recebido vai no início e na falha, e nada além do combinado sai da página'() {
    const c = await cenario(cx => cx.route('**/telemetria/eventos', r => r.fulfill({ status: 503 }))), a = { navegador: 'chrome', sistema: 'android', gpu: 'adreno' }, p = await c.abre(undefined, '&sala=sala-secreta&a=' + encodeURIComponent(JSON.stringify(a))); await p.evaluate(() => tel.parou(new Error('fulano@exemplo.test'))); for (let i = 0; i < 40 && c.pedidos.length < 2; i++) await dorme(50);
    const m = c.pedidos.at(-1), [s] = m.sessoes, [e] = m.eventos; assert.deepEqual(s, { id: s.id, versao: e.versao, atraso: 0, ...a }); assert.deepEqual(e.sessao, { id: s.id, atraso: 0 }); assert.deepEqual([e.navegador, e.sistema, e.gpu], ['chrome', 'android', 'adreno']); assert.notEqual(e.id, s.id); assert.doesNotMatch(JSON.stringify(c.pedidos), /secreta|fulano|exemplo|localhost|Mozilla/); return c;
  },
  async 'a fila de inícios tem teto, e servidor sem telemetria a apaga'() {
    let status = 503; const c = await cenario(cx => cx.route('**/telemetria/eventos', r => r.fulfill({ status }))); let p; for (let i = 0; i < 23; i++) { p = await c.abre(); await sai(p); } p = await c.abre(); assert.equal(await fila(p, 's_'), 20); status = 404; p = await c.abre(); await ate(p, 's_', 0); return c;
  },
  async 'armazenamento cheio não derruba a página nem conta sessão'() {
    const c = await cenario(cx => cx.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }; })), p = await c.abre(); await p.evaluate(() => tel.parou(new Error('x'))); await dorme(500); assert.equal(c.pedidos.length, 0); await c.espera(); return c;
  },
};
setTimeout(() => { console.log('RUIM: passou de 2 minutos'); process.exit(1); }, 120e3).unref(); let ruins = 0; const so = process.argv[2];
for (const [nome, f] of Object.entries(CASOS)) { if (so && !nome.includes(so)) continue; const t = Date.now(); try { const c = await f(); assert.deepEqual(c.quebras, []); await c.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 900)); } }
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Sessões certas.'); process.exit(ruins ? 1 : 0);
