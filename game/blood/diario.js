// O Safari do iPhone fecha a página sem dizer nada quando ela passa do que o aparelho aguenta, e abre de novo sozinho até desistir.
const STORAGE_KEY = 'ludgero_blood_diario', MB = 1048576, readEntry = () => { try { return JSON.parse(localStorage[STORAGE_KEY] || 'null'); } catch { return null; } };
const BYTES_PER_TEXEL = { 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8814: 16, 0x8C3A: 4, 0x8C3D: 4, 0x8CAC: 4, 0x81A6: 4, 0x81A5: 2, 0x8229: 1, 0x822B: 2, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8, 0x8D7C: 4, 0x8D70: 16, 0x8D76: 8, 0x822A: 2, 0x822C: 4, 0x8232: 1, 0x8238: 2, 0x8236: 4 };

export function trackGpuMemory(gl) {
  const totals = { meshes: 0, textures: 0, targets: 0, peak: 0 }, sizes = new WeakMap(), boundBuffers = {}, TEXTURE_BINDINGS = { [gl.TEXTURE_2D]: gl.TEXTURE_BINDING_2D, [gl.TEXTURE_2D_ARRAY]: gl.TEXTURE_BINDING_2D_ARRAY, [gl.TEXTURE_CUBE_MAP]: gl.TEXTURE_BINDING_CUBE_MAP, [gl.TEXTURE_3D]: gl.TEXTURE_BINDING_3D }, boundTexture = a => gl.getParameter(TEXTURE_BINDINGS[a]); let renderbuffer = null; const wrapped = [];
  const add = (o, kind, n) => { if (!o) return; const v = sizes.get(o); if (v) totals[v[0]] -= v[1]; sizes.set(o, [kind, n]); totals[kind] += n; totals.peak = Math.max(totals.peak, totals.meshes + totals.textures + totals.targets); }, release = o => { const v = o && sizes.get(o); if (v) { totals[v[0]] -= v[1]; sizes.delete(o); } };
  const watch = (k, f) => { const o = gl[k]; wrapped.push([k, o]); gl[k] = function (...a) { f(...a); return o.apply(gl, a); }; };
  const mipChainSize = (n, w, h, d, b) => { let t = 0; for (let i = 0; i < n; i++) { t += w * h * d * b; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } return t / MB; };
  watch('bindBuffer', (a, b) => { boundBuffers[a] = b; }); watch('bufferData', (a, d, u, i, n) => add(a === gl.ELEMENT_ARRAY_BUFFER ? gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING) : boundBuffers[a], 'meshes', (typeof d === 'number' ? d : n ? n * d.BYTES_PER_ELEMENT : d?.byteLength || 0) / MB)); watch('deleteBuffer', release);
  watch('deleteTexture', release);
  watch('texStorage2D', (a, n, f, w, h) => add(boundTexture(a), 'textures', mipChainSize(n, w, h, a === gl.TEXTURE_CUBE_MAP ? 6 : 1, BYTES_PER_TEXEL[f] ?? 1)));
  watch('texStorage3D', (a, n, f, w, h, d) => add(boundTexture(a), 'textures', mipChainSize(n, w, h, d, BYTES_PER_TEXEL[f] ?? 1)));
  watch('bindRenderbuffer', (a, r) => { renderbuffer = r; }); watch('renderbufferStorage', (a, f, w, h) => add(renderbuffer, 'targets', mipChainSize(1, w, h, 1, BYTES_PER_TEXEL[f] ?? 4))); watch('renderbufferStorageMultisample', (a, m, f, w, h) => add(renderbuffer, 'targets', mipChainSize(1, w, h, m, BYTES_PER_TEXEL[f] ?? 4))); watch('deleteRenderbuffer', release);
  return { totals, stop: () => { for (const [k, o] of wrapped) gl[k] = o; } };
}

const reportLines = (d, version) => ['A página fechou sozinha da última vez. Manda um print deste quadro.', `Parou em: ${d.etapa}, ${d.seg} s depois de começar`, `Placa: malhas ${d.malhas} MB, texturas ${d.fotos} MB, imagens de tela ${d.alvos} MB, pico ${d.pico} MB`, `Programa: ${d.wasm} MB · fase ${d.fase} · ${d.faltam} imagens por subir · ${d.quadros} quadros`, `Tela ${d.tela} · compressão ${d.comprime} · placa ${d.placa || '?'} · versão ${d.versao}${d.versao === version ? '' : ', agora ' + version}`, `Fechou ${d.vezes} ${d.vezes > 1 ? 'vezes seguidas' : 'vez'}`];
export let recoveredCrash = null;
let onGpuLost = null;
/** O aparelho desligou a placa de vídeo. Com a página atrás de outra coisa é normal e não conta; na frente, conta como queda. Depois disto nada mais é anotado. */
export const gpuLost = inBackground => onGpuLost?.(inBackground);
export async function checkPreviousRun(version) {
  const d = readEntry(); if (!d || d.saiu || new URLSearchParams(location.search).has('medir')) return;
  let benchmark = null; try { benchmark = JSON.parse(localStorage.gtasl_blood_partes || 'null'); } catch { } if (benchmark?.T && !benchmark.fim) return void (localStorage[STORAGE_KEY] = JSON.stringify({ ...d, saiu: 1 }));
  const o = JSON.parse(localStorage.gtasl_opt || '{}'); for (const k of ['esc', 'bordas', 'sombra']) delete o[k]; localStorage.gtasl_opt = JSON.stringify({ ...o, q: 0 });
  if (d.vezes < 2) return void (recoveredCrash = reportLines(d, version));
  const q = document.createElement('div'); q.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0d0f11;color:#fff;padding:24px max(24px,env(safe-area-inset-left));font:15px/1.45 Arial,sans-serif;overflow:auto';
  const lines = reportLines(d, version);
  for (const [i, l] of lines.entries()) { const p = document.createElement('p'); p.textContent = l; p.style.cssText = i ? 'margin:0 0 6px' : 'margin:0 0 12px;font-weight:700;font-size:17px'; q.append(p); }
  const b = document.createElement('button'); b.textContent = 'Abrir mesmo assim'; b.style.cssText = 'margin-top:12px;padding:12px 20px;border:0;border-radius:6px;background:#fff;color:#000;font:700 16px Arial'; q.append(b); document.body.append(q);
  await new Promise(r => b.addEventListener('click', r)); q.remove();
}

export function startJournal(version, readState) {
  let locked = false; const previous = readEntry(), count = previous && !previous.saiu ? previous.vezes + 1 : 1, t0 = performance.now(); let finalWrite = 0;
  const write = exited => { if (finalWrite || locked) return; finalWrite = exited; let d; try { d = readState(); } catch { d = { etapa: 'preparando a placa', malhas: 0, fotos: 0, alvos: 0, pico: 0, wasm: 0, fase: -1, faltam: 0, quadros: 0, tela: innerWidth + '×' + innerHeight, comprime: 'ainda não' }; } try { localStorage[STORAGE_KEY] = JSON.stringify({ ...d, versao: version, vezes: count, saiu: exited, seg: Math.round((performance.now() - t0) / 1000) }); } catch { } };
  onGpuLost = inBackground => { finalWrite = 0; write(inBackground ? 1 : 0); locked = true; };
  let lastWrite = 0; const tick = () => { const t = performance.now(); if (document.hidden || t - lastWrite < 120) return; lastWrite = t; write(0); };
  write(0); setInterval(tick, 2000);
  // sair de propósito não conta. Página escondida também não: o iPhone fecha as que ficam atrás, e isso é normal
  addEventListener('pagehide', () => write(1)); addEventListener('visibilitychange', () => { finalWrite = 0; write(document.hidden ? 1 : 0); if (document.hidden) finalWrite = 1; }); addEventListener('pageshow', v => { if (v.persisted) { finalWrite = 0; write(0); } });
  return tick;
}
