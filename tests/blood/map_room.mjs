// Two real clients in one room on the local server: the friend moves on the pause map, the room keeps running, and the route and the session survive closing and reopening it.
import fs from 'fs'; import assert from 'assert/strict'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), BASE = 'http://localhost:8799', SHOTS = process.argv[2]; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), sleep = ms => new Promise(r => setTimeout(r, ms)), errors = [];
setTimeout(() => { console.log('RUIM: passou de 4 minutos'); process.exit(1); }, 240e3).unref();

async function openClient(name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } }); context.setDefaultTimeout(30e3); const page = await context.newPage(), socket = { opened: 0, closed: 0, sent: 0, received: 0 };
  page.on('pageerror', e => errors.push(`${name}: ${e}`));
  page.on('websocket', ws => { if (!ws.url().includes('/sala/')) return; socket.opened++; ws.on('close', () => socket.closed++); ws.on('framesent', () => socket.sent++); ws.on('framereceived', () => socket.received++); });
  await page.goto(`${BASE}/blood/?teste&mudo&escala=.3`); await page.waitForFunction('window.T?.jogo', null, { timeout: 120e3 }); await page.evaluate(async () => { await T.pronto(); T.e.jogo_estado(T.jogo, 1); setInterval(() => T.e.jogo_perdoa(T.jogo), 500); window.PARADO = 0; });
  return Object.assign(page, { socket });
}
const position = page => page.evaluate('[T.n(T.GAME.x),T.n(T.GAME.z)]'), gap = async () => { const [a, b] = await Promise.all([position(ana), position(beto)]); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const text = (page, id) => page.locator(id).textContent(), inRoom = page => page.evaluate("document.getElementById('social').classList.contains('on')"), playing = page => page.evaluate("document.body.classList.contains('jogando')");
const teleport = async (page, x, z) => { await page.evaluate(async ([x, z]) => { T.e.jogo_vai(T.jogo, x, z, 0, 15); await T.pronto(); }, [x, z]); };
const press = async (page, ...keys) => { for (const k of keys) await page.keyboard.press(k); }, until = async (check, what, ms = 15e3) => { for (const end = Date.now() + ms; ;) { const v = await check(); if (v) return v; if (Date.now() > end) assert.fail(what); await sleep(150); } };
const openMap = async page => { await page.keyboard.press('KeyM'); await page.locator('#mpa.on').waitFor(); await sleep(400); }, shot = (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` });
const shownMetres = async () => { const m = /^([\d,]+) (k?m) daqui/.exec(await text(ana, '#mlonge')); return m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'km' ? 1000 : 1) : NaN; };
const joinRoom = async (page, name, code) => { await page.keyboard.press('KeyP'); await page.locator('.abas [data-tab=sla]').click(); await page.locator('#sln').fill(name); if (code) { await page.locator('#slc').fill(code); await page.locator('#sle').click(); } else { await page.locator('[data-sub=slcr]').click(); await page.locator('#slv').click(); } await until(() => inRoom(page), name + ' não entrou na sala'); };
const step = async (name, run) => { const t = Date.now(), note = await run(); console.log('ok  ', name, note || '', `${((Date.now() - t) / 1000).toFixed(1)} s`); };
const friend = () => ana.locator('#mlista .item', { hasText: 'Beto' });

const [ana, beto] = await Promise.all([openClient('Ana'), openClient('Beto')]); let failed = 0;
try {
  await step('os dois entram na mesma sala', async () => { await joinRoom(ana, 'Ana'); const code = new URL(ana.url()).searchParams.get('sala'); if (!await playing(ana)) await ana.locator('#sai').click(); await joinRoom(beto, 'Beto', code); await until(() => playing(beto), 'Beto não voltou a jogar'); await teleport(ana, 41, 48); await teleport(beto, 60, 40); await until(async () => (await ana.locator('.amigo').count()) === 1, 'Ana não vê o Beto'); return code; });
  await step('o amigo anda no mapa enquanto o mapa está aberto', async () => {
    await openMap(ana); await ana.locator('[data-filtro=amigos]').click(); await friend().waitFor(); await friend().click(); assert.equal(await text(ana, '#mnome'), 'Beto'); await shot(ana, 'sala-amigo-antes');
    const before = await shownMetres(), start = await position(beto), sent = ana.socket.sent, received = ana.socket.received, hour = await ana.evaluate('T.n(T.GAME.hour)'), seen = new Set(); await beto.keyboard.down('ShiftLeft'); await beto.keyboard.down('KeyW');
    for (let i = 0; i < 24; i++) { await sleep(400); seen.add(await shownMetres()); } await beto.keyboard.up('KeyW'); await beto.keyboard.up('ShiftLeft'); await sleep(1500);
    const end = await position(beto), walked = Math.hypot(end[0] - start[0], end[1] - start[1]), real = await gap(), shown = await shownMetres(); assert.ok(walked > 10, `o Beto só andou ${walked} m: o caso não prova nada`); assert.ok(seen.size > 4, 'a distância não mudou aos poucos: ' + [...seen]); assert.ok(Math.abs(real - shown) < 4, `o mapa diz ${shown} m, e são ${real}`); await shot(ana, 'sala-amigo-depois');
    assert.equal(await playing(ana), false); assert.ok(ana.socket.sent - sent > 5 && ana.socket.received - received > 5, 'a sala parou com o mapa aberto'); assert.ok(await ana.evaluate('T.n(T.GAME.hour)') > hour, 'o relógio da sala parou'); assert.equal(await beto.locator('.amigo').count(), 1, 'o Beto deixou de ver a Ana');
    return `(andou ${walked.toFixed(0)} m, mapa de ${before} para ${shown} m, real ${real.toFixed(0)}; ${ana.socket.sent - sent} mensagens enviadas e ${ana.socket.received - received} recebidas)`;
  });
  await step('rota até o amigo, e ela continua ao fechar e reabrir', async () => {
    await teleport(beto, 256, 225); await until(async () => await shownMetres() > 150, 'o amigo não foi para longe no mapa'); await friend().focus(); await press(ana, 'Enter', 'Enter'); await until(async () => /pela rua/.test(await text(ana, '#mlonge')), 'a rota não saiu'); assert.equal(await text(ana, '#mrota'), 'Tirar a rota'); await ana.locator('#mmenos').click(); await ana.locator('#mmenos').click(); await sleep(300); await shot(ana, 'sala-rota-ate-amigo'); const label = await text(ana, '#mlonge');
    await press(ana, 'KeyM'); assert.equal(await playing(ana), true); await sleep(1500); assert.ok(await ana.evaluate('T.n(T.GAME.routePointCount)') > 1, 'a rota sumiu no jogo'); await openMap(ana); assert.deepEqual([await text(ana, '#mnome'), await text(ana, '#mrota')], ['Beto', 'Tirar a rota']); return `(${label})`;
  });
  await step('fechar e reabrir várias vezes não derruba a sessão nem acumula mapa', async () => {
    for (const close of [['KeyM'], ['KeyP'], ['Escape', 'Escape'], ['KeyM'], ['KeyP'], ['KeyM']]) { for (const k of close) if (!await playing(ana)) await press(ana, k); assert.equal(await playing(ana), true, close.join()); assert.equal(await ana.evaluate("document.getElementById('map').width"), 0, 'o mapa fechado segue na memória'); await openMap(ana); assert.equal(await friend().count(), 1); }
    assert.deepEqual([ana.socket.opened, ana.socket.closed, beto.socket.opened, beto.socket.closed], [1, 0, 1, 0], 'a conexão caiu ou foi refeita'); assert.ok(await inRoom(ana) && await inRoom(beto)); assert.equal(await beto.locator('.amigo').count(), 1);
  });
  await step('Ir direto leva até o amigo, e o Beto vê a Ana chegar', async () => { await ana.locator('#mvai').click(); await until(async () => await playing(ana) && await gap() < 15, 'a Ana não chegou perto do Beto', 30e3); await until(async () => { const b = await position(beto); return beto.evaluate(([x, z]) => { const l = T.marcas; for (let i = 4; i < l.length; i += 3) if (l[i + 2] > 100 && Math.hypot(l[i] - x, l[i + 1] - z) < 15) return true; return false; }, b); }, 'o Beto não vê a Ana do lado'); assert.ok(await inRoom(ana)); return `(${(await gap()).toFixed(0)} m)`; });
  await step('o amigo sai com a rota marcada: o foco fica no menu, a rota pode ser tirada, e ele volta', async () => {
    const code = new URL(beto.url()).searchParams.get('sala'); await teleport(beto, -473, -300); await openMap(ana); await ana.locator('[data-filtro=tudo]').click(); await until(async () => { await friend().click(); return await shownMetres() > 150; }, 'o amigo não foi para longe no mapa'); await ana.locator('#mrota').click(); await until(async () => /pela rua/.test(await text(ana, '#mlonge')), 'a rota não saiu'); await friend().focus();
    await beto.keyboard.press('KeyP'); await beto.locator('.abas [data-tab=sla]').click(); await beto.locator('#sls').click(); await beto.locator('#disim').click(); await until(async () => !await inRoom(beto), 'o Beto não saiu'); await until(async () => !await friend().count(), 'o Beto não sumiu do mapa');
    assert.ok(await ana.evaluate("document.getElementById('mpa').contains(document.activeElement)"), 'o foco se perdeu'); await shot(ana, 'sala-amigo-saiu'); assert.equal(await text(ana, '#mrota'), 'Tirar a rota', 'a rota ficou sem botão para tirar'); await ana.locator('#mrota').click(); await sleep(1500); assert.equal(await ana.evaluate('T.n(T.GAME.routePointCount)'), 0, 'a rota continuou'); assert.ok(await inRoom(ana));
    await beto.locator('#slc').fill(code); await beto.locator('#sle').click(); await until(() => inRoom(beto), 'o Beto não voltou'); await until(async () => await friend().count() === 1, 'o Beto não voltou ao mapa'); assert.equal(ana.socket.closed, 0);
  });
  assert.deepEqual(errors, []);
} catch (e) { failed = 1; console.log('RUIM', e.stack.slice(0, 900), errors.join(' | ')); if (SHOTS) for (const [n, p] of [['ana', ana], ['beto', beto]]) await p.screenshot({ path: `${SHOTS}/falha-${n}.png` }).catch(() => { }); }
await browser.close(); console.log(failed ? '1 caso ruim' : 'Mapa certo na sala.'); process.exit(failed);
