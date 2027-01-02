import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { parseArgs } from 'node:util';
import { PROTO } from '../../game/js/proto.js';

const { values: options, positionals: wanted } = parseArgs({ allowPositionals: true, options: { rooms: { type: 'string' }, out: { type: 'string' }, png: { type: 'boolean', default: false } } });
const { chromium } = createRequire(process.env.NODE_PATH ? path.join(process.env.NODE_PATH, 'x.js') : '/usr/lib/node_modules/x.js')('playwright');
const GAME = path.resolve(import.meta.dirname, '../../game'), OUT = path.resolve(options.out ?? path.join(GAME, 'site')), AT_ONCE = 3, WIDE = { width: 1920, height: 1080 }, TALL = { width: 1080, height: 1440 };
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', png: 'image/png', woff2: 'font/woff2' };
const NICKNAMES = ['Duda', 'Beto', 'Tati', 'Gui', 'Kauan', 'Rafa', 'Lu', 'Marquinhos', 'Bia', 'Juca', 'Pri', 'Teco', 'Leti', 'Vini', 'Cadu', 'Nanda', 'Tonho', 'Mari', 'Fê', 'Dudu', 'Sandra', 'Neco', 'Gabi', 'Pedro', 'Carol', 'Digo', 'Ju', 'Leo', 'Isa', 'Nina', 'Lari'];

const HELPERS = `(async () => {
  await T.pronto(); const E = T.e, J = T.jogo, G = T.GAME, V = T.VEHICLE; let eye = null;
  const nap = t => new Promise(r => setTimeout(r, t)), ground = (x, z) => E.jogo_altura(J, x, z), car = (i, k) => E.jogo_veiculo(J, i, k), press = k => { E.jogo_tecla(J, k, 1); E.jogo_tecla(J, k, 0); };
  const run = async (frames, dt = 1 / 30) => { for (let i = 0; i < frames; i++) { E.jogo_perdoa(J); T.quadro(dt); if (i % 4 === 0) await nap(1); } };
  const settle = async () => { const end = Date.now() + 60000; for (let quiet = 0; quiet < 30; quiet++) { if (Date.now() > end) throw Error('the scene did not settle'); T.quadro(.02); await nap(4); if (T.n(G.placeReady) !== 1 || T.n(G.pendingRequests) || T.n(G.nearMissing) || T.n(G.bodiesMissing)) quiet = 0; } };
  const look = (x, y, z, yaw) => { eye = [x + Math.sin(yaw) * 3, y, z + Math.cos(yaw) * 3, yaw, 3]; }, lookAt = (x, height, z, tx, tz) => look(x, ground(x, z) + height, z, Math.atan2(tx - x, tz - z));
  const around = (i, turn, distance, height, aim = 0) => { const yaw = car(i, V.heading) + turn, x = car(i, V.x) + Math.sin(yaw) * distance, z = car(i, V.z) + Math.cos(yaw) * distance; look(x, car(i, V.y) + height, z, yaw + Math.PI + aim); };
  const free = () => { eye = null; E.jogo_olho(J, 0, 0, 0, 0, 0); }, go = async (x, z, yaw, hour) => { free(); E.jogo_vai(J, x, z, yaw, hour); await settle(); };
  const mine = () => { for (let i = 0; i < T.n(G.vehicleCount); i++) if (car(i, V.driver) === 1) return i; return -1; };
  const enter = async i => { const yaw = car(i, V.heading), reach = car(i, V.model) >= 52 ? 2.4 : 1.4; E.jogo_enfia(J, car(i, V.x) + reach * Math.cos(yaw), car(i, V.y), car(i, V.z) - reach * Math.sin(yaw)); await run(5); press(6); for (let k = 0; k < 300 && T.n(G.onFoot); k++) await run(1); if (T.n(G.onFoot)) throw Error('did not get in'); };
  const spawn = async model => { for (let k = 0; !E.jogo_surge(J, model); k++) { if (k > 900) throw Error('the vehicle did not arrive'); T.quadro(.02); await nap(5); } return T.n(G.vehicleCount) - 1; };
  const offers = () => document.getElementById('balcao').hidden ? [] : [...document.querySelectorAll('#opcoes button')];
  const work = async (name, hour) => { const place = T.lojas.find(l => l.ramo === 5 && l.nome.includes(name)); await go(place.x, place.z, 0, hour); for (let i = 0; i < 60 && !T.n(G.workTrade); i++) { await run(20); if (T.n(G.nearShop) < 0) continue; if (!offers().length) press(17); await run(6); offers()[0]?.click(); await run(6); } if (!T.n(G.workTrade)) throw Error('the job did not start'); return T.n(G.workVehicle); };
  const develop = () => { for (let i = 0; i < 24; i++) { if (eye) E.jogo_olho(J, ...eye); T.quadro(-1); } };
  E.jogo_estado(J, 1); E.jogo_mapinha(J, 0, 0, 0, 0); for (const id of ['fps', 'left', 'avisos', 'rua', 'toast']) document.getElementById(id).style.visibility = 'hidden'; Object.assign(window, { E, J, G, V, nap, ground, car, press, run, settle, look, lookAt, around, free, go, mine, enter, spawn, work, develop }); await settle();
})()`;

const SCENES = {
  square: { views: [['square', WIDE], ['square-tall', TALL]], act: `await go(41, -28, -.84, 18.4); await run(120)`, eye: { 'square': `look(74, ground(60, -50) + 15, -62, Math.atan2(-60, 64))`, 'square-tall': `look(58, ground(60, -50) + 9, -52, Math.atan2(-50, 50))` } },
  night: { views: [['night', WIDE], ['night-tall', TALL]], act: `await go(41, -28, -.84, 20.75); await run(150); E.jogo_tempo(J, 0, 20.75)`, eye: { 'night': `look(74, ground(60, -50) + 15, -62, Math.atan2(-60, 64))`, 'night-tall': `look(58, ground(60, -50) + 9, -52, Math.atan2(-50, 50))` } },
  truck: { views: [['truck', WIDE]], act: `const i = await work('Copobras', 7.3); await run(20); around(i, .62, 9, 1.7, .18)` },
  noon: { views: [['noon', WIDE]], act: `await go(150, 20, -2.3, 12.2); await run(200); lookAt(96, 2.2, -14, 40, -62)` },
  rain: { views: [['rain', WIDE]], act: `E.jogo_tempo(J, 1, 15.2); await go(75, -41, -2.28, 15.2); const i = await spawn(2); await enter(i); E.jogo_poe(J, 130, 8, Math.atan2(-31, -28)); await run(900, .1); E.jogo_tempo(J, 1, 15.2); E.jogo_poe(J, 130, 8, Math.atan2(-31, -28)); await settle(); E.jogo_tecla(J, 0, 1); await run(110); E.jogo_tecla(J, 0, 0); around(mine(), -.28, 6.6, 1.05, -.1)` },
  mass: { views: [['mass', WIDE]], act: `await go(41, -28, -.84, 18.5); await run(1500); E.jogo_tempo(J, 0, 20.35); await run(60); lookAt(40, 1.9, -36, -2, 4)` },
  taxi: { views: [['taxi', WIDE]], act: `const i = await work('táxi', 22); await run(20); around(i, .75, 5.6, 1.35, .2)` },
  tow: { views: [['tow', WIDE]], act: `const i = await work('Guincho', 10); await run(20); around(i, .6, 9, 1.8, .15)` },
  hill: { views: [['hill', WIDE]], act: `await go(-60, 60, .8, 17.8); await run(60); look(-190, ground(0, 0) + 62, -330, Math.atan2(190, 330))` },
  garage: { views: [['garage', WIDE]], page: true, before: `localStorage.gtasl_economia = JSON.stringify({ cash: 3400 })`, act: `await go(-160, -300, -.84, 17.5); const i = await spawn(2); await enter(i); window.PARADO = 0; dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', key: 'Tab' })); for (let k = 0; k < 200 && !document.querySelector('[data-oficina]'); k++) await run(3); await run(60)` },
  room: { views: [['room', WIDE]], page: true, room: true, act: `await go(33, -25, -.84, 18.5)` },
};

async function crowd(room, heights, spots) {
  const sockets = []; for (let n = 0; n < spots.length; n++) sockets.push(await new Promise((ok, no) => {
    const [x, z, yaw] = spots[n], ws = new WebSocket(`ws://localhost:${options.rooms}/sala/${room}`), say = m => ws.readyState === 1 && ws.send(m); ws.onerror = () => no(Error('no room server'));
    ws.onopen = () => say(JSON.stringify({ t: 'oi', v: PROTO, k: `crowd-${process.pid}-${n}`, n: NICKNAMES[n], a: n % 15, h: 18.5, c: 0, p: [x, z], pub: 0 }));
    ws.onmessage = ({ data }) => { if (data === '.') return; const m = JSON.parse(data); if (m.t === 'nao') no(Error(m.por)); if (m.t !== 'ola') return; setInterval(() => say(JSON.stringify({ t: 'e', ms: Date.now(), p: [x, heights[n], z, yaw, 'idle', 0, 0, 0, 0, 0], u: [0, 0, 0], c: [] })), 400); setInterval(() => say('.'), 1000); ok(ws); };
  })); return () => sockets.forEach(ws => ws.close(1000));
}
const SPOTS = NICKNAMES.map((_, n) => { const row = Math.floor(n / 7), k = n % 7, along = (k - 3) * (1.35 + row * .3) + (row % 2) * .7 + Math.sin(n * 5) * .3, deep = row * 1.9 + Math.cos(n * 3) * .5, s = Math.sin(-.76), c = Math.cos(-.76); return [28.5 + along * c + deep * s, -21 - along * s + deep * c, 2.38 + Math.sin(n * 7) * .6]; });

const files = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(GAME, u); if (!f.startsWith(GAME) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => files.on('listening', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });

async function save(page, name, png) {
  fs.mkdirSync(OUT, { recursive: true }); if (options.png) fs.writeFileSync(path.join(OUT, `${name}.png`), png);
  const sizes = name.endsWith('-tall') ? [[900, '']] : /^(square|night)$/.test(name) ? [[1600, '']] : [[1600, ''], [800, '-small']];
  const blank = await browser.newPage(); for (const [width, suffix] of sizes) {
    const url = await blank.evaluate(async ([data, width]) => { const image = new Image(); image.src = data; await image.decode(); const c = document.createElement('canvas'); c.width = width; c.height = Math.round(image.height * width / image.width); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(image, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .74); }, ['data:image/png;base64,' + png.toString('base64'), width]);
    fs.writeFileSync(path.join(OUT, `${name}${suffix}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  } await blank.close(); console.log('ok', name);
}

async function take(name) {
  const scene = SCENES[name], room = `photo-${process.pid}`; if (scene.room && !options.rooms) return console.log(`skipped ${name}: it needs --rooms=<port of npm run dev in servidor>`);
  for (const [view, viewport] of scene.views) {
    const context = await browser.newContext({ viewport }), page = await context.newPage(); page.on('pageerror', x => console.log(name, String(x).slice(0, 300)));
    await page.addInitScript(before => { localStorage.gtasl_telemetria = '0'; localStorage.gtasl_nome = '"Tu"'; if (before) (0, eval)(before); }, scene.before);
    await page.goto(`${scene.room ? `http://localhost:${options.rooms}` : `http://127.0.0.1:${files.address().port}`}/blood/?teste&mudo&q=2&auto=0&escala=1${scene.room ? `&sala=${room}` : ''}`); await page.waitForFunction('window.T?.jogo', null, { timeout: 120000 }); await page.evaluate(HELPERS);
    let leave = () => { }; if (scene.room) { await page.evaluate(`document.getElementById('slv')?.click(); run(60)`); const heights = await page.evaluate(spots => spots.map(([x, z]) => window.ground(x, z)), SPOTS); leave = await crowd(room, heights, SPOTS); }
    await page.evaluate(`(async () => { ${scene.act}; ${scene.eye?.[view] ?? ''} })()`);
    if (scene.room) await page.evaluate(`(async () => { await run(240); lookAt(36.5, 2, -29.5, 24, -17); await run(30) })()`);
    const png = scene.page ? (await page.evaluate('develop()'), await page.screenshot()) : Buffer.from((await page.evaluate(`develop(), document.getElementById('tela').toDataURL('image/png')`)).split(',')[1], 'base64');
    await save(page, view, png); leave(); await context.close();
  }
}

async function social() {
  const photo = path.join(OUT, 'square.webp'), page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(pathToFileURL(path.resolve(import.meta.dirname, '../marca/cover.html')).href + '?foto=' + encodeURIComponent(pathToFileURL(photo).href)); await page.evaluate(() => document.fonts.ready); await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(OUT, 'social.jpg'), type: 'jpeg', quality: 82 }); await page.close(); console.log('ok social');
}

const queue = wanted.length ? wanted : Object.keys(SCENES), cover = queue.includes('square'), failed = [];
await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let name; (name = queue.shift());) await take(name).catch(x => { failed.push(name); console.log('BAD', name, String(x).slice(0, 400)); }); }));
if (cover && !failed.includes('square')) await social(); await browser.close(); files.close(); process.exit(failed.length ? 1 : 0);
