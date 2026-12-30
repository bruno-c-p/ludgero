import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), BASE = 'http://localhost:8799', FOTOS = process.argv[2]; if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const PC = { viewport: { width: 1280, height: 720 } }, CELULAR = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
async function abre(nome, tela) {
  const c = await b.newContext({ ...tela, ...(FOTOS ? { recordVideo: { dir: path.join(FOTOS, 'video-' + nome), size: tela.viewport } } : {}) }), t0 = Date.now(), p = await c.newPage(); p.on('pageerror', x => confere(false, 'page error for ' + nome, String(x).slice(0, 300)));
  await p.addInitScript(() => { localStorage.gtasl_telemetria = '0'; delete Element.prototype.requestFullscreen; });
  await p.goto(`${BASE}/blood/?mudo&escala=.5`); await p.waitForFunction('window.READY', null, { timeout: 120000, polling: 300 }); return Object.assign(p, { t0, nome });
}
const foto = async (p, n) => { if (FOTOS) { await p.waitForTimeout(1200); await p.screenshot({ path: path.join(FOTOS, `depois-${n}.png`), timeout: 60000 }); } }, pausa = p => p.waitForTimeout(FOTOS ? 1500 : 0);
const some = (l, ms = 15000) => l.waitFor({ state: 'detached', timeout: ms }).then(() => true, () => false), vem = (l, ms = 15000) => l.waitFor({ timeout: ms }).then(() => true, () => false);
const linha = (p, s) => p.locator('#slr li', { hasText: s }), codigo = async p => { await p.locator('#sld').waitFor({ timeout: 30000 }); return p.locator('#slt').textContent(); };
const chegou = (p, n) => p.waitForFunction(n => { const l = [...document.querySelectorAll('.amigo')]; return document.body.classList.contains('jogando') && l.length === n && l.every(a => a.style.display); }, n, { timeout: 30000 }).then(() => true, () => false);

const [ana, beto, caio] = await Promise.all([abre('ana', PC), abre('beto', CELULAR), abre('caio', PC)]);
let pedidos = 0, falsa = { salas: [] }; const finge = r => { pedidos++; return falsa ? r.fulfill({ json: falsa }) : r.fulfill({ status: 500, body: '' }); };

const goTo = (p, s) => p.evaluate(s => document.querySelector(`#sla [data-sub=${s}]`).click(), s);
await caio.route('**/salas', finge); await caio.locator('#amg').click(); await goTo(caio, 'slab'); confere(await vem(caio.locator('#slzt', { hasText: 'Nenhuma sala aberta agora' })) && await caio.locator('#slzb').isVisible(), 'an empty list has a text and a create button'); await foto(caio, 'computador-2-lista-vazia');
falsa = { salas: [{ sala: 'praca-1200', n: 3, cheia: false, ha: 720 }, { sala: 'sino-7750', n: 1, cheia: false, ha: 20 }, { sala: 'morro-3318', n: 32, cheia: true, ha: 7300 }] };
confere(await vem(linha(caio, 'praca-1200')), 'the open list updates by itself'); confere(/3 de 32 · há 12 min/.test(await linha(caio, 'praca-1200').textContent()), 'shows head count and age'); confere(await linha(caio, 'morro-3318').locator('button').isDisabled(), 'a full room is disabled'); await foto(caio, 'computador-3-lista-cheia');
await linha(caio, 'sino-7750').locator('button').focus(); falsa = { salas: [falsa.salas[1], { ...falsa.salas[0], n: 4 }] }; await linha(caio, '4 de 32').waitFor({ timeout: 15000 }); confere(await caio.evaluate("document.activeElement.getAttribute('aria-label')") === 'Entrar na sala sino-7750', 'updating does not take keyboard focus away');
pedidos = 0; await caio.waitForTimeout(12000); confere(pedidos >= 1 && pedidos <= 2, 'requests the list every 10 s', pedidos); await goTo(caio, 'slo'); pedidos = 0; await caio.waitForTimeout(11500); confere(pedidos === 0, 'another panel of the tab requests nothing', pedidos); await caio.locator('#sai').click(); pedidos = 0; await caio.waitForTimeout(12000); confere(pedidos === 0, 'a closed panel requests nothing', pedidos);
await caio.unroute('**/salas');

await caio.locator('#amg').click(); await goTo(caio, 'slcr'); await caio.locator('#sln').fill('Caio'); confere(!await caio.locator('#slb').isChecked(), 'a room starts private if nobody changes it'); await caio.locator('#slv').click(); const privada = await codigo(caio);
await ana.locator('#amg').click(); await foto(ana, 'computador-1-painel'); await pausa(ana); await goTo(ana, 'slcr'); await ana.locator('#sln').fill('Ana'); await ana.locator('#slbl').click(); await pausa(ana); await ana.locator('#slv').click(); const publica = await codigo(ana); await foto(ana, 'computador-4-na-sala');

await beto.locator('#amg').tap(); await goTo(beto, 'slab'); confere(await vem(linha(beto, publica)), 'B sees the public room of A in the list', publica); confere(await linha(beto, privada).count() === 0, 'the private room of C does not show up', privada); await foto(beto, 'celular-1-painel');
await linha(beto, publica).locator('button').scrollIntoViewIfNeeded(); await foto(beto, 'celular-2-lista'); await pausa(beto); await linha(beto, publica).locator('button').tap(); confere(await vem(beto.locator('#slm', { hasText: 'apelido' })), 'without a nickname, asks for one');
await beto.locator('#sln').fill('Beto'); await ana.locator('#sai').click(); await ana.locator('#play').click(); await linha(beto, publica).locator('button').tap();
confere(await chegou(beto, 1) && await chegou(ana, 1), 'B joined from the list and both see each other'); for (const [p, n] of [[ana, 'Beto'], [beto, 'Ana']]) confere(await vem(p.locator('.amigo b', { hasText: n })), `${p.nome} sees ${n} on the street`);
await ana.waitForTimeout(FOTOS ? 4000 : 300); await foto(ana, 'computador-5-juntos'); await foto(beto, 'celular-3-juntos');

const cai = async p => { await p.evaluate(() => { const s = WebSocket.prototype.send; window.OI = null; WebSocket.prototype.send = function (d) { if (d.includes('"t":"oi"')) { window.OI = JSON.parse(d); WebSocket.prototype.send = s; } else if (!window.OI) this.close(); return s.call(this, d); }; }); await p.waitForFunction("window.OI&&document.getElementById('social').classList.contains('on')", null, { timeout: 20000 }); return p.evaluate('window.OI.pub'); };
confere(await cai(beto) === 0, 'someone not in charge drops and returns without asking for a public room'); await chegou(ana, 1); confere(await cai(ana) === 1, 'the creator drops and returns with the room still public'); await chegou(beto, 1);
const painel = async p => { await p.evaluate("document.getElementById('amg').click()"); await p.locator('#sld').waitFor({ state: 'attached' }); };
await caio.locator('#slu').evaluate(e => e.click()); confere(await vem(caio.locator('#slun', { hasText: 'aparece em Salas abertas' })), 'it can become public after being created'); confere((await (await fetch(BASE + '/salas')).json()).salas.some(x => x.sala === privada), 'and it enters the list');
await caio.locator('#slu').evaluate(e => e.click()); await vem(caio.locator('#slun', { hasText: 'só entra quem tem o código' })); await caio.waitForTimeout(300); confere(!(await (await fetch(BASE + '/salas')).json()).salas.some(x => x.sala === privada), 'back to private, and out of the list');
await painel(beto); confere(await beto.locator('#slu').isDisabled() && await beto.locator('#slg button').count() === 0, 'someone who did not create it changes nothing and removes nobody');
await ana.keyboard.press('Escape'); await ana.waitForFunction("document.getElementById('menu').classList.contains('on')", null, { timeout: 15000 }); await ana.locator('.abas [data-tab=sla]').click(); const tira = ana.locator('#slg button'); await tira.waitFor(); await tira.click(); confere(await tira.textContent() === 'Tirar?', 'removing someone asks for a second tap'); await foto(ana, 'computador-6-tirar'); await tira.click();
// Ana's page hears it first. A dropped connection also takes Beto out for a moment, so his page has to say why, too
const removed = p => p.waitForFunction(() => !document.getElementById('social').classList.contains('on') && document.getElementById('toast').textContent.includes('te tirou dela'), null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
confere(await some(ana.locator('.amigo')) && await removed(beto), 'the creator removes the other person');

const videos = [ana, beto].map(p => [p.nome, p.video(), p.t0]); for (const p of [ana, beto, caio]) await p.context().close();
if (FOTOS) for (const [n, v, t] of videos) { fs.renameSync(await v.path(), path.join(FOTOS, `video-${n}.webm`)); console.log(`video-${n}.webm começou ${t}`); }
await b.close(); process.exit(ruins ? 1 : 0);
