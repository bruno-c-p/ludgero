import { GAME } from '../js/readouts.js';
export const wait = s => new Promise(r => setTimeout(r, s * 1000)), oneDecimal = x => x.toFixed(1).replace('.', ',');
export const PLACES = [['avenida à noite', 29.5, -70.3, -2.29, 22], ['praça de dia', 41, -28, 0, 15]];
const without = (...l) => ({ some: d => !d.s && l.includes(d.q) });
const PARTS = [
  ['tudo ligado', null],
  ['só os pedidos, 1 triângulo cada', { um: true }],
  ['sem pintar os pontos', { tesoura: true }],
  ['sombra vazia, mapa refeito', { some: d => d.s }],
  ['sem prédios', without('prédio')],
  ['sem ruas e calçadas', without('rua')],
  ['sem terreno', without('terreno')],
  ['sem árvores de perto', without('árvore')],
  ['sem arbustos e cercas vivas', without('planta')],
  ['sem árvores de longe', without('retrato')],
  ['sem objetos da rua', without('objeto')],
  ['sem gente e bichos', without('gente')],
  ['sem carros', without('carro')],
  ['imagem com 4x os pontos', { escala: 2 }],
  ['sem limite de fila', { fila: true }],
  ['tudo ligado, no fim', null],
];
const classify = (l, v) => { const a = l.replace(/^aL,/, 'aP,'); return a === 'aP,aN,aC,aU,aW' || a === 'aP,aN,aT,aC,aU,aW' ? 'prédio' : a === 'aP,aI' ? 'terreno' : a === 'aP,aN,aT,aC,aW' ? 'carro' : a === 'aP,aI,aG' && /uJ\.x-12/.test(v) ? 'retrato' : a === 'aP,aN,aC,aU,aI,aG' ? 'árvore' : /aX/.test(a) ? 'gente' : a === 'aP,aN,aT,aC,aU,aW,aI,aG' ? /float s8\(/.test(v) ? 'planta' : 'objeto' : /aI|aG/.test(a) ? 'planta' : /^aP,aN(,aC|,aA|$)/.test(a) ? 'rua' : ''; };
export { classify };
let leaving = false;
const K = 'gtasl_blood_partes', save = d => { if (leaving) return; try { localStorage.setItem(K, JSON.stringify(d)); } catch { } }, load = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
const frameDoublingNote = () => { if (!document.body.classList.contains('dedo')) return ''; let r; try { r = JSON.parse(localStorage.getItem('gtasl_ritmo')); } catch { } const f = x => Math.round(1000 / x); return (document.body.dataset.dobra ? ' · medido com meio quadro' : '') + (r?.sem && r?.com ? ` · Jogando: ${f(r.sem)} fps com quadro inteiro, ${f(r.com)} com meio, ficou no ${r.liga ? 'meio' : 'inteiro'}` : ''); };
export const reloadPage = measuring => { const u = new URL(location.href); if (measuring) save({ ...load(), fim: 1 }); leaving = true; u.searchParams.delete('sala'); for (const k of ['partes', 'custo']) u.searchParams.delete(k); if (measuring) u.searchParams.set('custo', 'benchmark'); location.replace(u.href); };
const createButton = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'position:static;width:auto;height:auto;margin:0 0 0 8px;padding:9px 14px;border:0;border-radius:6px;background:#f4eee1;color:#0d0f11;font:600 13px/1 system-ui,sans-serif;cursor:pointer'; b.onclick = f; return b; };
const openPanel = () => { const c = document.createElement('div'); c.dataset.measurement = ''; c.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:8px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));max-height:100%;overflow:auto'; document.body.append(c); return c; };
const HEADERS = { partes: [['fps', ...PLACES.flatMap(l => [l[0], 'jogo ms', 'espera'])], 'Cada linha: quadros por segundo com aquela parte desligada. Jogo: ms do processador por quadro. Espera: vezes por segundo em que a tela pediu um quadro e a placa ainda devia três.'],
  custo: [['', ...PLACES.flatMap(l => [`${l[0]}, fps`, 'ms', 'diferença'])], 'Fps: quantos quadros por segundo daria sem o limite da tela. Ms: tempo até a placa terminar um quadro. Diferença: no tempo, contra tudo ligado.'] };
export function createTable(rows) {
  const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums';
  for (const [i, l] of rows.entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 10px 0 0;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); }
  return q;
}
function showResults(panel, T, note, version, onBack = () => reloadPage(false), kind = 'partes') {
  const [header, text] = HEADERS[kind] || HEADERS.partes;
  panel.textContent = ''; panel.style.inset = '0'; if (window.TELA?.h < 400) panel.style.font = '11px/1.35 system-ui,sans-serif'; const q = createTable([header, ...T]);
  const buttons = document.createElement('div'), content = document.createElement('div'); content.style.cssText = 'display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px'; buttons.style.cssText = 'flex:1 1 130px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px 0'; buttons.append(createButton('Voltar pro jogo', onBack), createButton('Medir de novo', () => reloadPage(true))); content.append(q, buttons);
  const p = document.createElement('div'); p.style.marginTop = '6px'; p.textContent = `${text} ${note} · Blood ${version} · Manda um print deste quadro.`; panel.append(content, p);
}
export function showLastResults(version) {
  const d = load(); if (!d?.T) return; if (!d.fim) save({ ...d, fim: 1 }); const c = openPanel();
  const u = new URL(location.href); if (u.searchParams.has('custo')) { u.searchParams.delete('custo'); history.replaceState(null, '', u.href); }
  showResults(c, d.T, d.nota || `A página fechou sozinha depois de: ${d.parou}`, d.versao || version, () => c.remove(), d.tipo);
}
function openBanner() {
  document.getElementById('menu').inert = true; const panel = openPanel(), status = document.createElement('span'); panel.style.display = 'flex'; panel.style.alignItems = 'center'; panel.style.justifyContent = 'space-between'; status.textContent = 'Benchmark: esperando a cidade abrir';
  panel.append(status, createButton('Parar', () => { const d = load(); if (d?.T && !d.fim) save({ ...d, nota: `Parado depois de: ${d.parou}${frameDoublingNote()}`, fim: 1 }); reloadPage(false); })); return [panel, status];
}
export function createCostScreen(version, sceneNote) {
  const [panel, status] = openBanner(); let started = false; navigator.wakeLock?.request('screen').catch(() => { });
  return {
    step(t) { status.textContent = t; if (!started) { started = true; save({ T: [], parou: 'começar', tipo: 'custo', versao: version, fim: 0 }); } },
    save(T, lastStep) { save({ T, parou: lastStep, tipo: 'custo', versao: version, fim: 0 }); },
    finish(T, note) { note = sceneNote() + 'tela ' + note + frameDoublingNote(); save({ T, nota: note, tipo: 'custo', versao: version, fim: 1 }); panel.style.display = 'block'; showResults(panel, T, note, version, undefined, 'custo'); },
  };
}
export async function measureParts({ enterPlay, e, jogo, canvas, gl, version, enqueue, onFrame, setScale, baseScale, stallCount, setUnlimitedQueue }) {
  const n = k => e.jogo_numero(jogo, k), na = f => new Promise(r => enqueue(() => { f(); r(); })), d = { s: false, t: false, q: '' }, names = new WeakMap(); let rule = null, framebuffer = null, viewport = [0, 0], shadowSize = 0;
  const nameProgram = p => { if (!p) return ''; let a = names.get(p); if (a === undefined) { const v = gl.getShaderSource(gl.getAttachedShaders(p)[0]) || ''; names.set(p, a = classify([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v)); } return a; };
  const updatePass = () => { d.s = !!framebuffer && viewport[0] === viewport[1] && viewport[0] >= 512; if (d.s) shadowSize = viewport[0]; d.t = !!framebuffer && !d.s && viewport[0] < canvas.width; };
  const wrap = (o, k, f) => { const v = o[k].bind(o); o[k] = (...a) => { if (f(...a) !== false) return v(...a); }; };
  wrap(gl, 'useProgram', p => { d.q = nameProgram(p); }); wrap(gl, 'bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) { framebuffer = f; updatePass(); } }); wrap(gl, 'viewport', (x, y, w, h) => { viewport = [w, h]; updatePass(); });
  const shouldDraw = () => !(rule?.some?.(d) && !(framebuffer === null && viewport[0] === canvas.width));
  const wrapDraw = (k, toSingle) => { const v = gl[k].bind(gl); gl[k] = (...a) => { if (shouldDraw()) v(...(rule?.um ? toSingle(a) : a)); }; };
  wrapDraw('drawElements', a => [a[0], 3, a[2], a[3]]); wrapDraw('drawArrays', a => [a[0], a[1], 3]); wrapDraw('drawElementsInstanced', a => [a[0], 3, a[2], a[3], 1]); wrapDraw('drawArraysInstanced', a => [a[0], a[1], 3, 1]);
  wrap(gl, 'clear', () => !rule?.limpa?.(d));
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) { const v = md.multiDrawElementsWEBGL.bind(md); md.multiDrawElementsWEBGL = (m, c, co, ...r) => { if (shouldDraw()) v(m, rule?.um ? new Int32Array(c.length).fill(3) : c, co, ...r); }; }
  const applyRule = r => { rule = r; setUnlimitedQueue(!!r?.fila); if (r?.tesoura) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } else gl.disable(gl.SCISSOR_TEST); if (r?.escala) setScale(baseScale * r.escala); };
  const previous = load(); if (previous && !previous.fim && previous.T) { save({ ...previous, fim: 1 }); showResults(openPanel(), previous.T, `A página fechou sozinha depois de: ${previous.parou}`, previous.versao || version); return; }
  const [panel, status] = openBanner();
  try { await navigator.wakeLock?.request('screen'); } catch { }
  while (!window.READY) await wait(.1);
  const sampleFrames = s => new Promise(r => { let n = 0, t = 0, c = 0; const e0 = stallCount(); onFrame((dt, js) => { t += dt; c += js; n++; if (t > s * 1000) { onFrame(null); r([n * 1000 / t, c / n, (stallCount() - e0) * 1000 / t]); } }); }), T = PARTS.map(p => [p[0]]), resolution = `${canvas.width}×${canvas.height}`;
  await na(enterPlay);
  for (const [place, x, z, yaw, hora] of PLACES) {
    await na(() => e.jogo_vai(jogo, x, z, yaw, hora)); for (let i = 0; i < 100 && (await wait(.1), n(GAME.placeReady) !== 1); i++); await wait(5);
    for (const [i, [part, r]] of PARTS.entries()) { status.textContent = `Medindo ${place}: ${part} (${i + 1} de ${PARTS.length})`; applyRule(r); await wait(.8); const [f, c, q] = await sampleFrames(2.5); T[i].push(oneDecimal(f), oneDecimal(c), oneDecimal(q)); applyRule(null); if (r?.escala) setScale(baseScale); save({ T, parou: `${place}, ${part}`, versao: version, fim: 0 }); }
  }
  const note = `${resolution} · sombra ${shadowSize}`; save({ T, nota: note, versao: version, fim: 1 }); panel.style.display = 'block'; showResults(panel, T, note, version); window.PARTES_ = T;
}
