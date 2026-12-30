import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { PROTO } from '../../game/js/proto.js';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), BASE = 'http://localhost:8799', FOTOS = process.argv[2]; if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const PC = { viewport: { width: 1280, height: 720 } }, CELULAR = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
async function abre(nome, tela, busca = '') {
  const c = await b.newContext({ ...tela, permissions: ['clipboard-read', 'clipboard-write'], ...(FOTOS ? { recordVideo: { dir: path.join(FOTOS, 'video-' + nome), size: tela.viewport } } : {}) }), t0 = Date.now(), p = await c.newPage(); p.on('pageerror', x => confere(false, 'erro na página de ' + nome, String(x).slice(0, 300)));
  await p.addInitScript(() => { localStorage.gtasl_telemetria = '0'; delete Element.prototype.requestFullscreen; }); // a tela cheia sem janela encolhe a gravação
  // READY says when the game opened. The load event also waits for what the game does not need, such as the cover photo, and has only 30 s
  await p.goto(`${BASE}/blood/?mudo&escala=.5${busca}`, { waitUntil: 'commit' }); await p.waitForFunction('window.READY', null, { timeout: 120000, polling: 300 }); await p.evaluate('window.MESMA=1');
  return Object.assign(p, { t0, nome });
}
const dito = (p, r) => p.locator('#slm').filter({ hasText: r }).waitFor({ timeout: 20000 }).then(() => true, () => false), foto = (p, n) => FOTOS && p.screenshot({ path: path.join(FOTOS, `depois-${n}.png`), timeout: 60000 });
const estado = p => p.evaluate(() => ({ sala: new URL(location).searchParams.get('sala'), codigo: document.getElementById('slt').textContent, link: document.getElementById('sll').value, painel: document.getElementById('slf').hidden, jogando: document.body.classList.contains('jogando'), amigos: document.querySelectorAll('.amigo').length }));
// o jogo só mexe no display da etiqueta depois de saber onde o amigo está
const chegou = (p, n) => p.waitForFunction(n => { const l = [...document.querySelectorAll('.amigo')]; return document.getElementById('social').classList.contains('on') && document.body.classList.contains('jogando') && l.length === n && l.every(a => a.style.display); }, n, { timeout: 30000 }).then(() => true, () => false);
const names = p => p.locator('#slg li b').allTextContents(), faces = p => p.evaluate(() => [...document.querySelectorAll('#slg li:not(.empty)')].map(l => [l.querySelector('b').textContent, l.querySelector('span').style.backgroundPosition, l.querySelector('i').style.getPropertyValue('--c')]));
const digita = async (p, s) => { await p.locator('#slc').fill(''); await p.locator('#slc').pressSequentially(s, { delay: FOTOS ? 70 : 0 }); };
const enche = async (sala, n) => { const l = []; for (let i = 0; i < n; i++) { const w = new WebSocket(`ws://localhost:8799/sala/${sala}`); await new Promise((ok, erro) => { w.onopen = () => w.send(JSON.stringify({ t: 'oi', v: PROTO, k: 'cheia-' + i, n: 'X' + i, a: 1, h: 15, c: 0 })); w.onmessage = ok; w.onerror = erro; }); l.push(w); } return l; };

const [ana, beto, lia] = await Promise.all([abre('ana', PC), abre('beto', CELULAR), abre('lia', CELULAR)]), dela = `a${Date.now() % 1e9}`;
await ana.locator('#amg').click(); await foto(ana, 'computador-1-entrar'); await ana.locator('#sln').fill('Ana'); await ana.locator('[data-sub=slcr]').click(); await ana.locator('#slv').click(); await ana.locator('#sld').waitFor(); const sala = await ana.locator('#slt').textContent();
const vemCaio = abre('caio', PC, '&sala=' + sala);
confere(/^[a-z]+-\d{4}$/.test(sala), 'quem cria vê o código', sala); confere((await ana.locator('#slt').boundingBox()).height > 28, 'o código aparece grande');
await ana.locator('#slj').click(); confere(await ana.evaluate('navigator.clipboard.readText()') === sala, 'o botão copia só o código'); await ana.locator('#slk').click(); confere(new URL(await ana.evaluate('navigator.clipboard.readText()')).searchParams.get('sala') === sala, 'the other button copies the link'); confere((await names(ana)).join() === 'Ana,31 vagas', 'the creator sees themselves and how many places are free'); await foto(ana, 'computador-2-convidar');

await beto.locator('#amg').tap(); await foto(beto, 'celular-1-entrar'); const visivel = await beto.evaluate(() => { const c = document.getElementById('slc').getBoundingClientRect(), t = document.querySelector('#sla .corpo').getBoundingClientRect(); return c.top >= t.top && c.bottom <= t.bottom; }); confere(visivel, 'no celular o campo aparece sem rolar');
await digita(beto, sala); await beto.locator('#sle').tap(); confere(await dito(beto, 'apelido'), 'sem apelido, pede o apelido'); await beto.locator('#sln').fill('Beto');
await digita(beto, ''); await beto.locator('#sle').tap(); confere(await dito(beto, 'Digita o código'), 'campo vazio');
await digita(beto, 'http://x/'); await beto.locator('#sle').tap(); confere(await dito(beto, 'não parece certo'), 'código impossível');
await digita(beto, 'ganso 0000'); await beto.keyboard.press('Enter'); confere(await dito(beto, 'Não tem ninguém na sala ganso-0000'), 'código que não existe'); await foto(beto, 'celular-2-codigo-errado');
{ const e = await estado(beto); confere(e.sala === null && !e.jogando && !e.painel && !e.amigos, 'errar o código não entra em sala nenhuma', JSON.stringify(e)); }
{ const l = await enche(dela, 32); await digita(beto, dela); await beto.locator('#sle').tap(); confere(await dito(beto, 'Sala cheia'), 'sala cheia'); for (const w of l) w.close(); }
await beto.evaluate(() => { const s = window.ENVIA = WebSocket.prototype.send; WebSocket.prototype.send = function (d) { s.call(this, d.replace(/"v":\d+/, '"v":1')); }; });
await digita(beto, sala); await beto.locator('#sle').tap(); confere(await dito(beto, /versão nova.*Recarrega/), 'versão diferente'); await beto.evaluate('WebSocket.prototype.send=ENVIA');

await digita(beto, ' ' + sala.toUpperCase().replace('-', '  ') + ' '); await foto(beto, 'celular-3-digitado'); await beto.locator('#sle').tap(); await ana.locator('#sai').click(); await ana.locator('#play').click();
confere(await chegou(beto, 1) && await chegou(ana, 1), 'entrou pelo código, e os dois se veem'); confere(await beto.evaluate('window.MESMA') === 1, 'sem recarregar a página');
for (const [p, n] of [[ana, 'Beto'], [beto, 'Ana']]) confere(await p.locator('.amigo b', { hasText: n }).waitFor({ timeout: 15000 }).then(() => true, () => false), `${p.nome} vê ${n} na rua`);
await ana.waitForTimeout(FOTOS ? 4000 : 500); await foto(ana, 'computador-3-juntos'); await foto(beto, 'celular-4-juntos');

const caio = await vemCaio; confere(await caio.locator('#sli').textContent() === 'Sala ' + sala && await caio.locator('#slv').isVisible(), 'the invite opens on the button that joins it'); await caio.locator('#slx [data-tab=character]').click(); await caio.locator('#people button').nth(3).click(); await caio.locator('.abas [data-tab=sla]').click(); await caio.locator('#sln').fill('Caio'); await caio.locator('#slv').click(); await chegou(caio, 2); await chegou(beto, 2);
{ const r = await faces(ana); confere(r.map(q => q[0]).join() === 'Ana,Beto,Caio' && r[2][1] !== r[1][1] && new Set(r.map(q => q[2])).size === 3 && (await names(ana)).at(-1) === '29 vagas', 'the panel shows all three, each with their face and color', JSON.stringify(r)); confere((await faces(caio)).find(q => q[0] === 'Caio')[1] === r[2][1], 'Ana sees the face Caio picked'); confere(await beto.evaluate(() => [...document.querySelectorAll('#slg .empty i')].length === 3 && [...document.querySelectorAll('#slg .empty i')].every(e => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)')), 'on a phone the three empty slots have an outline'); }
{ const [c, k] = await Promise.all([estado(beto), estado(caio)]); confere(JSON.stringify(c) === JSON.stringify(k) && c.sala === sala, 'pelo código e pelo link, o mesmo estado', JSON.stringify([c, k])); }
await beto.evaluate("document.getElementById('sls').click();document.getElementById('disim').click()"); await ana.waitForFunction("document.querySelectorAll('.amigo').length===1", null, { timeout: 15000 }); confere((await names(ana)).join() === 'Ana,Caio,Vaga,Vaga,Vaga,Vaga', 'leaving frees the slot');
await beto.evaluate(t => { document.getElementById('slc').value = t; document.getElementById('sle').click(); }, `Vem jogar! ${await ana.locator('#sll').inputValue()} te espero`); confere(await chegou(beto, 2), 'link inteiro colado no campo também entra');

await lia.locator('#amg').tap(); await lia.locator('#sln').fill('Lia'); await digita(lia, 'x'); await lia.locator('#sle').tap(); await dito(lia, 'não parece certo');
for (const [nome, tamanho, sobra] of [['deitado', { width: 844, height: 390 }, 175], ['em pé', { width: 390, height: 664 }, 330]]) {
  await lia.setViewportSize(tamanho); await lia.waitForFunction(v => document.documentElement.classList.contains('deitado') === v, nome === 'em pé'); await lia.locator('#slc').focus();
  await lia.evaluate(h => { Object.defineProperty(visualViewport, 'height', { get: () => h, configurable: true }); visualViewport.dispatchEvent(new Event('resize')); }, sobra); await lia.waitForTimeout(400);
  const r = await lia.evaluate(() => ['slc', 'slm'].map(i => { const e = document.getElementById(i), q = e.getBoundingClientRect(), t = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return [Math.round(q.top), Math.round(q.bottom), t === e]; }));
  confere(r.every(([a, z, livre]) => a >= 0 && z <= sobra && livre), `teclado aberto, celular ${nome}: campo e recado à vista`, JSON.stringify(r)); await foto(lia, `celular-teclado-${nome.replace(' ', '-').replace('é', 'e')}`);
  await lia.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')); }); confere(await lia.evaluate("!document.documentElement.classList.contains('teclado')"), 'teclado fechado, o painel volta');
}

const t0 = Math.max(ana.t0, beto.t0), videos = [ana, beto].map(p => [p.nome, p.video(), p.t0]); for (const p of [ana, beto, caio, lia]) await p.context().close();
if (FOTOS) for (const [n, v, t] of videos) { fs.renameSync(await v.path(), path.join(FOTOS, `video-${n}.webm`)); console.log(`video-${n}.webm começa ${(t0 - t) / 1000} s antes`); }
await b.close(); process.exit(ruins ? 1 : 0);
