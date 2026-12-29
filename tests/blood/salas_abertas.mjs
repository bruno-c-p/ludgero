import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), BASE = 'http://localhost:8799', FOTOS = process.argv[2]; if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const PC = { viewport: { width: 1280, height: 720 } }, CELULAR = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
async function abre(nome, tela) {
  const c = await b.newContext({ ...tela, ...(FOTOS ? { recordVideo: { dir: path.join(FOTOS, 'video-' + nome), size: tela.viewport } } : {}) }), t0 = Date.now(), p = await c.newPage(); p.on('pageerror', x => confere(false, 'erro na página de ' + nome, String(x).slice(0, 300)));
  await p.addInitScript(() => { localStorage.gtasl_telemetria = '0'; delete Element.prototype.requestFullscreen; });
  await p.goto(`${BASE}/blood/?mudo&escala=.5`); await p.waitForFunction('window.READY', null, { timeout: 120000, polling: 300 }); return Object.assign(p, { t0, nome });
}
const foto = async (p, n) => { if (FOTOS) { await p.waitForTimeout(1200); await p.screenshot({ path: path.join(FOTOS, `depois-${n}.png`), timeout: 60000 }); } }, pausa = p => p.waitForTimeout(FOTOS ? 1500 : 0);
const some = (l, ms = 15000) => l.waitFor({ state: 'detached', timeout: ms }).then(() => true, () => false), vem = (l, ms = 15000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
const linha = (p, s) => p.locator('#slr li', { hasText: s }), codigo = async p => { await p.locator('#sld').waitFor({ timeout: 30000 }); return p.locator('#slt').textContent(); };
const chegou = (p, n) => p.waitForFunction(n => { const l = [...document.querySelectorAll('.amigo')]; return document.body.classList.contains('jogando') && l.length === n && l.every(a => a.style.display); }, n, { timeout: 30000 }).then(() => true, () => false);

const [ana, beto, caio] = await Promise.all([abre('ana', PC), abre('beto', CELULAR), abre('caio', PC)]);
let pedidos = 0, falsa = { salas: [] }; const finge = r => { pedidos++; return falsa ? r.fulfill({ json: falsa }) : r.fulfill({ status: 500, body: '' }); };

await caio.route('**/salas', finge); await caio.locator('#amg').click(); confere(await vem(caio.locator('#slzt', { hasText: 'Nenhuma sala aberta agora' })) && await caio.locator('#slzb').isVisible(), 'lista vazia tem texto e botão de criar'); await foto(caio, 'computador-2-lista-vazia');
falsa = { salas: [{ sala: 'praca-1200', n: 3, cheia: false, ha: 720 }, { sala: 'sino-7750', n: 1, cheia: false, ha: 20 }, { sala: 'morro-3318', n: 6, cheia: true, ha: 7300 }] };
confere(await vem(linha(caio, 'praca-1200')), 'a lista aberta se atualiza sozinha'); confere(/3 de 6 · há 12 min/.test(await linha(caio, 'praca-1200').textContent()), 'mostra lotação e idade'); confere(await linha(caio, 'morro-3318').locator('button').isDisabled(), 'sala cheia fica desativada'); await foto(caio, 'computador-3-lista-cheia');
await linha(caio, 'sino-7750').locator('button').focus(); falsa = { salas: [falsa.salas[1], { ...falsa.salas[0], n: 4 }] }; await linha(caio, '4 de 6').waitFor({ timeout: 15000 }); confere(await caio.evaluate("document.activeElement.getAttribute('aria-label')") === 'Entrar na sala sino-7750', 'atualizar não tira o foco do teclado');
pedidos = 0; await caio.waitForTimeout(12000); confere(pedidos >= 1 && pedidos <= 2, 'pede a lista a cada 10 s', pedidos); await caio.locator('#sla [data-fechar]').click(); pedidos = 0; await caio.waitForTimeout(12000); confere(pedidos === 0, 'painel fechado não pede nada', pedidos);
await caio.unroute('**/salas');

await caio.locator('#amg').click(); await caio.locator('#sln').fill('Caio'); confere(!await caio.locator('#slb').isChecked(), 'a sala nasce privada se ninguém mexer'); await caio.locator('#slv').click(); const privada = await codigo(caio);
await ana.locator('#amg').click(); await foto(ana, 'computador-1-painel'); await pausa(ana); await ana.locator('#sln').fill('Ana'); await ana.locator('#slbl').click(); await pausa(ana); await ana.locator('#slv').click(); const publica = await codigo(ana); await foto(ana, 'computador-4-na-sala');

await beto.locator('#amg').tap(); confere(await vem(linha(beto, publica)), 'B vê a sala pública de A na lista', publica); confere(await linha(beto, privada).count() === 0, 'a sala privada de C não aparece', privada); await foto(beto, 'celular-1-painel');
await linha(beto, publica).locator('button').scrollIntoViewIfNeeded(); await foto(beto, 'celular-2-lista'); await pausa(beto); await linha(beto, publica).locator('button').tap(); confere(await vem(beto.locator('#slm', { hasText: 'apelido' })), 'sem apelido, pede o apelido');
await beto.locator('#sln').fill('Beto'); await ana.locator('#sla [data-fechar]').click(); await ana.locator('#play').click(); await linha(beto, publica).locator('button').tap();
confere(await chegou(beto, 1) && await chegou(ana, 1), 'B entrou pela lista e os dois se veem'); for (const [p, n] of [[ana, 'Beto'], [beto, 'Ana']]) confere(await vem(p.locator('.amigo b', { hasText: n })), `${p.nome} vê ${n} na rua`);
await ana.waitForTimeout(FOTOS ? 4000 : 300); await foto(ana, 'computador-5-juntos'); await foto(beto, 'celular-3-juntos');

const cai = async p => { await p.evaluate(() => { const s = WebSocket.prototype.send; window.OI = null; WebSocket.prototype.send = function (d) { if (d.includes('"t":"oi"')) { window.OI = JSON.parse(d); WebSocket.prototype.send = s; } else if (!window.OI) this.close(); return s.call(this, d); }; }); await p.waitForFunction("window.OI&&document.getElementById('social').classList.contains('on')", null, { timeout: 20000 }); return p.evaluate('window.OI.pub'); };
confere(await cai(beto) === 0, 'quem não cuida da sala cai e volta sem pedir que ela seja pública'); await chegou(ana, 1); confere(await cai(ana) === 1, 'quem criou cai e volta com ela ainda pública'); await chegou(beto, 1);
const painel = async p => { await p.evaluate("document.getElementById('amg').click()"); await p.locator('#sld').waitFor({ state: 'attached' }); };
await caio.locator('#slu').evaluate(e => e.click()); confere(await vem(caio.locator('#slun', { hasText: 'aparece em Salas abertas' })), 'dá para tornar pública depois de criar'); confere((await (await fetch(BASE + '/salas')).json()).salas.some(x => x.sala === privada), 'e ela entra na lista');
await caio.locator('#slu').evaluate(e => e.click()); await vem(caio.locator('#slun', { hasText: 'só entra quem tem o código' })); await caio.waitForTimeout(300); confere(!(await (await fetch(BASE + '/salas')).json()).salas.some(x => x.sala === privada), 'voltou a privada e saiu da lista');
await painel(beto); confere(await beto.locator('#slu').isDisabled() && await beto.locator('#slg button').count() === 0, 'quem não criou não muda nem tira ninguém');
await ana.keyboard.press('Escape'); await ana.waitForFunction("document.getElementById('menu').classList.contains('on')", null, { timeout: 15000 }); await ana.locator('#amg').click(); const tira = ana.locator('#slg button'); await tira.waitFor(); await tira.click(); confere(await tira.textContent() === 'Tirar?', 'tirar alguém pede um segundo toque'); await foto(ana, 'computador-6-tirar'); await tira.click();
confere(await some(ana.locator('.amigo')) && await beto.locator('#slf').waitFor({ state: 'attached' }).then(() => beto.evaluate("!document.getElementById('social').classList.contains('on')")), 'quem criou a sala tira o outro dela');

const videos = [ana, beto].map(p => [p.nome, p.video(), p.t0]); for (const p of [ana, beto, caio]) await p.context().close();
if (FOTOS) for (const [n, v, t] of videos) { fs.renameSync(await v.path(), path.join(FOTOS, `video-${n}.webm`)); console.log(`video-${n}.webm começou ${t}`); }
await b.close(); process.exit(ruins ? 1 : 0);
