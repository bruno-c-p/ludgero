// ?medir=trancos: says what holds the frame back on this device and how bad the worst moments are, in a panel the player can screenshot. Only downloaded when asked for.
import { GAME } from '../js/readouts.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), at = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0, median = l => at([...l].sort((a, b) => a - b), .5), v1 = x => x.toFixed(1).replace('.', ',');

/** Four readings of the same frame, each without one more thing, become what each thing costs. Noise can make a reading smaller than the next one: it then costs nothing.
 * @param {{ all: number, noPixels: number, noTriangles: number, noDraws: number }} t */
export function costs(t) {
  const noDraws = Math.min(t.noDraws, t.all), noTriangles = Math.min(t.all, Math.max(t.noTriangles, noDraws)), noPixels = Math.min(t.all, Math.max(t.noPixels, noTriangles));
  return { game: noDraws, calls: noTriangles - noDraws, triangles: noPixels - noTriangles, pixels: t.all - noPixels };
}
/** @param {{ ms: number }[]} frames */
export function histogram(frames) {
  const l = frames.map(f => f.ms).sort((a, b) => a - b), total = l.reduce((a, b) => a + b, 0);
  return { frames: l.length, p50: at(l, .5), p95: at(l, .95), p99: at(l, .99), worst: l.at(-1) ?? 0, late: total ? l.filter(x => x > 34).reduce((a, b) => a + b, 0) / total : 0 };
}
const NAMES = { game: 'jogo e preparo (processador)', calls: 'chamadas à placa (navegador e driver)', triangles: 'triângulos (placa)', pixels: 'pintura dos pontos (placa)' };
const PLACES = [['avenida', 29.5, -70.3, -2.29], ['betoneira', -499, 9, -1.571]], ROAD = [5.86, -102.46, -2.28, 270], SPEED = 20;

export async function mede({ e, jogo, tela, gl, versao, cena, ouve, faz, quadro, ajusta }) {
  const n = k => e.jogo_numero(jogo, k), inFrame = f => new Promise(/** @param {(v?: any) => void} r */ r => faz(() => { f(); r(); })), key = (k, on) => inFrame(() => e.jogo_tecla(jogo, k, on)), px = new Uint8Array(4);
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:14px/1.45 system-ui,sans-serif;padding:10px 18px;overflow:auto;max-height:100%'; const say = t => { box.textContent = t; };
  document.body.append(box); say('Medindo: espera a cidade abrir');
  const ready = async () => { for (let i = 0; i < 300 && (await wait(50), n(GAME.placeReady) !== 1); i++); await wait(2500); };

  let sent = 0, mode = ''; const wrap = (o, k, f) => { const real = o[k].bind(o); o[k] = (...a) => f(real, a); };
  for (const k of ['bufferData', 'bufferSubData', 'texSubImage2D', 'texSubImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D']) wrap(gl, k, (real, a) => { for (const x of a) if (ArrayBuffer.isView(x)) sent += x.byteLength; else if (x && typeof x === 'object' && x.width) sent += x.width * x.height * 4; return real(...a); });
  const draw = (o, k, one) => wrap(o, k, (real, a) => { if (mode !== 'noDraws') real(...(mode === 'noTriangles' ? one(a) : a)); });
  draw(gl, 'drawArrays', a => a); draw(gl, 'drawElements', a => [a[0], 3, a[2], a[3]]); draw(gl, 'drawElementsInstanced', a => [a[0], 3, a[2], a[3], 1]); draw(gl, 'drawArraysInstanced', a => [a[0], a[1], 3, 1]);
  const many = gl.getExtension('WEBGL_multi_draw'); if (many) draw(many, 'multiDrawElementsWEBGL', a => [a[0], new Int32Array(a[1].length).fill(3), ...a.slice(2)]);

  const record = async (seconds, move) => { const frames = []; let from = 0; sent = 0; await new Promise(/** @param {(v?: any) => void} done */ done => ouve((ms, js) => { from ||= performance.now(); const t = (performance.now() - from) / 1000; frames.push({ ms, js, mb: sent / 1048576, t, cars: n(GAME.vehicleCount), people: n(GAME.personCount) }); sent = 0; if (t > seconds) { ouve(null); done(); } else faz(() => move?.(t)); })); return frames.slice(1); };
  while (!window.READY) await wait(20);
  // Whole blocks of the city keep arriving after the game opens, and the player is already in the square
  say('Medindo os piores momentos: logo ao abrir'); await inFrame(() => e.jogo_vai(jogo, 41, -28, 1.4, 15)); const opening = await record(20);
  // Out of the options: the real key, and the settings applied again as when one of them changes
  say('Medindo os piores momentos: voltando das Opções'); const pauseKey = () => { for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code: 'KeyP', bubbles: true })); }; pauseKey(); await wait(3000); faz(ajusta); pauseKey(); const resumed = await record(6);

  const finish = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, MODES = ['all', 'noPixels', 'noTriangles', 'noDraws'], parts = {};
  for (const [name, x, z, yaw] of PLACES) {
    say(`Medindo onde vai o tempo: ${name}`); await inFrame(() => e.jogo_vai(jogo, x, z, yaw, 15)); await ready(); window.PARADO = 1; await wait(50);
    /** @type {Record<string, number[]>} */
    const t = Object.fromEntries(MODES.map(m => [m, []]));
    for (let round = 0; round < 10; round++) for (const m of round % 2 ? MODES.toReversed() : MODES) {
      mode = m; if (m !== 'all') { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } quadro(1 / 60); finish(); const from = performance.now(); for (let i = 0; i < 3; i++) quadro(1 / 60); finish(); t[m].push((performance.now() - from) / 3); mode = ''; gl.disable(gl.SCISSOR_TEST); await wait(0);
    }
    window.PARADO = 0; parts[name] = { total: median(t.all), ...costs({ all: median(t.all), noPixels: median(t.noPixels), noTriangles: median(t.noTriangles), noDraws: median(t.noDraws) }) };
  }

  say('Medindo os piores momentos: de carro'); await inFrame(() => e.jogo_vai(jogo, n(GAME.ownCarX) + 1.5, n(GAME.ownCarZ), 0, 15)); await ready(); await key(6, 1); await key(6, 0); for (let i = 0; i < 100 && n(GAME.onFoot); i++) await wait(50);
  const [x, z, yaw, length] = ROAD, go = d => { e.jogo_poe(jogo, x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, yaw); e.jogo_empurra(jogo, 0, SPEED); }, drove = !n(GAME.onFoot), drive = drove ? await record(length / SPEED, t => go(Math.min(length, t * SPEED))) : [];
  if (drove) { await key(6, 1); await key(6, 0); }
  // The first sight of the truck, its close model arriving, and then the camera turning around it
  say('Medindo os piores momentos: chegando na betoneira'); await inFrame(() => e.jogo_vai(jogo, -440, 9, -1.571, 15)); await ready();
  const height = n(GAME.y), truck = await record(12, t => { if (t < 6) e.jogo_enfia(jogo, -440 - 59 * t / 6, height, 9); else e.jogo_olha(jogo, .06, 0); });

  const moments = { 'logo ao abrir': opening, 'voltando das Opções': resumed, 'de carro': drive, 'betoneira': truck }, table = document.createElement('table'); table.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums'; const row = (cells, bold = false) => { const r = table.insertRow(); cells.forEach((c, i) => { const d = r.insertCell(); d.textContent = c; d.style.cssText = `padding:1px 18px 1px 0;${i ? 'text-align:right;' : ''}${bold ? 'font-weight:700' : ''}`; }); };
  const names = Object.keys(parts); row(['Um quadro parado, em ms', ...names], true); row(['quadro inteiro', ...names.map(p => v1(parts[p].total))]); for (const [k, text] of Object.entries(NAMES)) row([text, ...names.map(p => `${v1(parts[p][k])} (${Math.round(parts[p][k] / parts[p].total * 100)}%)`)]);
  row([' ']); row(['Em movimento, em ms', 'metade até', '95% até', '99% até', 'pior', 'tempo abaixo de 30 fps'], true); const stats = {}; for (const [k, l] of Object.entries(moments)) { const h = stats[k] = histogram(l); row([`${k} (${h.frames} quadros)`, v1(h.p50), v1(h.p95), v1(h.p99), v1(h.worst), Math.round(h.late * 100) + '%']); }
  row([' ']); row(['Os piores quadros', 'ms', 'processador', 'MB enviados', 'carros', 'gente'], true); const worst = Object.entries(moments).flatMap(([k, l]) => l.map(f => ({ ...f, where: k }))).sort((a, b) => b.ms - a.ms).slice(0, 6); for (const f of worst) row([`${f.where}, aos ${v1(f.t)} s`, v1(f.ms), v1(f.js), v1(f.mb), f.cars, f.people]);
  const heaviest = Object.keys(NAMES).reduce((a, b) => names.reduce((s, p) => s + parts[p][b], 0) > names.reduce((s, p) => s + parts[p][a], 0) ? b : a);
  const title = document.createElement('div'), foot = document.createElement('div'); title.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:6px'; title.textContent = `O que mais pesa: ${NAMES[heaviest]}`; foot.style.marginTop = '8px';
  foot.textContent = `${window.PLACA()} · tela ${tela.width}×${tela.height}, cena ${Math.round(tela.width * cena())}×${Math.round(tela.height * cena())} · ${many ? 'com' : 'sem'} desenho em grupo · ${navigator.userAgent.match(/(Firefox|Edg|OPR|Chrome|Version)\/[\d.]+/)?.[0] || ''} · ${navigator.hardwareConcurrency} núcleos · Blood ${versao}. Manda um print deste quadro.`;
  box.textContent = ''; box.style.inset = '0'; box.append(title, table, foot); window.BOTTLENECK = { parts, stats, worst, heaviest, drove };
}
