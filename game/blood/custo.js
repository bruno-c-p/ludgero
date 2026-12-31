// Quanto a placa gasta com cada parte do quadro, em ms: ?custo. Ao contrário de ?partes, não conta quadros por segundo: pinta vários quadros seguidos,
// espera a placa terminar e divide o tempo, então serve também onde o jogo já bate no limite da tela. São vários de uma vez porque o relógio do Safari só anda de 1 em 1 ms. Cada linha é comparada com o quadro inteiro medido logo antes e logo depois,
// porque o aparelho quente vai ficando mais lento. A imagem sai errada de propósito enquanto mede. Só é baixado quando pedido.
const wait = s => new Promise(r => setTimeout(r, s * 1000)), oneDecimal = x => x.toFixed(1).replace('.', ',');
const PLACES = [['avenida à noite', 29.5, -70.3, -2.29, 22], ['praça de dia', 41, -28, 0, 15]];
const BATCH = 4, PAIRS = 8, MIN_PAIRS = 4, ENOUGH_MS = 1600, REBUILD = [3, 10];
const FLAT = 1, SHADOW = 2, FOG = 4, REFLECTION = 8, LAMPS = 16, TEXTURES = 32, LAMPS_ONLY = 64, HEADLIGHTS_ONLY = 128, SURFACES = 256;
const without = (...l) => ({ some: d => d.c && l.includes(d.q) });
const PARTS = [
  ['nada mudado', {}],
  ['pontos de uma cor só', { teste: FLAT }],
  ['prédios de uma cor só', { teste: FLAT, de: 'prédio' }], ['terreno de uma cor só', { teste: FLAT, de: 'terreno' }], ['ruas de uma cor só', { teste: FLAT, de: 'rua' }],
  ['sem ler a sombra', { teste: SHADOW }],
  ['sem névoa', { teste: FOG }],
  ['sem reflexo e luz do céu', { teste: REFLECTION }],
  ['sem postes e faróis', { teste: LAMPS }],
  ['sem fotos dos materiais', { teste: TEXTURES }],
  ['bordas com 4 amostras', { amostras: 4 }],
  ['sem suavizar as bordas', { amostras: 0 }],
  ['sem pintar os pontos', { tesoura: true }],
  ['1 triângulo por desenho', { um: true }],
  ['sem desenhar nada', { some: () => true }],
  ['sombra vazia', { some: d => d.s }],
  ['sem os efeitos depois da cena', { some: d => d.t }],
  ['sem prédios', without('prédio')], ['sem ruas e calçadas', without('rua')], ['sem terreno', without('terreno')], ['sem árvores de perto', without('árvore')], ['sem plantas', without('planta')],
  ['sem árvores de longe', without('retrato')], ['sem objetos da rua', without('objeto')], ['sem gente', without('gente')], ['sem carros', without('carro')], ['sem céu', without('céu')],
  ['metade dos triângulos', { parte: .5 }], ['um quarto dos triângulos', { parte: .25 }], ['sem pintar, metade dos triângulos', { parte: .5, tesoura: true }], ['sombra com metade dos triângulos', { parte: .5, de: 'sombra' }],
  ['com metade dos pontos', { escala: Math.SQRT1_2 }],
  ['com o dobro dos pontos', { escala: Math.SQRT2 }],
];
const TRIALS = [
  ['nada mudado', {}], ['pontos de uma cor só', { teste: FLAT }],
  ['prédios de uma cor só', { teste: FLAT, de: 'prédio' }],
  ['terreno de uma cor só', { teste: FLAT, de: 'terreno' }],
  ['ruas de uma cor só', { teste: FLAT, de: 'rua' }],
  ['árvores de perto de uma cor só', { teste: FLAT, de: 'árvore' }],
  ['plantas de uma cor só', { teste: FLAT, de: 'planta' }],
  ['árvores de longe de uma cor só', { teste: FLAT, de: 'retrato' }],
  ['objetos da rua de uma cor só', { teste: FLAT, de: 'objeto' }],
  ['carros de uma cor só', { teste: FLAT, de: 'carro' }],
  ['gente de uma cor só', { teste: FLAT, de: 'gente' }],
  ['céu de uma cor só', { teste: FLAT, de: 'céu' }],
  ['sem ler a sombra', { teste: SHADOW }], ['sem névoa', { teste: FOG }], ['sem reflexo e luz do céu', { teste: REFLECTION }], ['sem postes e faróis', { teste: LAMPS }], ['sem fotos dos materiais', { teste: TEXTURES }],
  ['sem fotos de rua, terreno e parede', { teste: SURFACES }],
  ['sem postes', { teste: LAMPS_ONLY }], ['sem faróis', { teste: HEADLIGHTS_ONLY }],
  ...['prédio', 'terreno', 'rua', 'árvore', 'planta', 'objeto', 'carro', 'gente'].map(q => [`${q}: 1 triângulo por desenho`, { um: true, de: q }]), ['sombra: 1 triângulo por desenho', { um: true, de: 'sombra' }], ['sombra vazia', { some: d => d.s }],
  ['sem borda macia nas folhas', { firme: true }], ['1 triângulo por desenho', { um: true }], ['nada mudado, de novo', {}],
];
const TRIANGLE_PARTS = ['nada mudado', 'metade dos triângulos', 'um quarto dos triângulos', '1 triângulo por desenho', 'sem desenhar nada', 'sem pintar os pontos', 'sem pintar, metade dos triângulos', 'pontos de uma cor só', 'sombra vazia', 'sem suavizar as bordas', 'com metade dos pontos', 'com o dobro dos pontos', 'nada mudado, de novo'];
const SHORT_PARTS = ['nada mudado', 'pontos de uma cor só', 'prédios de uma cor só', 'terreno de uma cor só', 'sem ler a sombra', 'sem postes e faróis', 'bordas com 4 amostras', 'sem pintar os pontos', 'sem desenhar nada', 'sombra vazia', 'sem os efeitos depois da cena', 'sem árvores de perto', 'sem plantas'];
const classify = (l, v, f) => { const a = l.replace(/^aL,/, 'aP,'); return a === 'aP,aN,aC,aU,aW' || a === 'aP,aN,aT,aC,aU,aW' ? 'prédio' : a === 'aP,aI' ? 'terreno' : a === 'aP,aN,aT,aC,aW' ? 'carro' : a === 'aP,aI,aG' && /uJ\.x-12/.test(v) ? 'retrato' : a === 'aP,aN,aC,aU,aI,aG' ? 'árvore' : /aX/.test(a) ? 'gente' : a === 'aP,aN,aT,aC,aU,aW,aI,aG' ? /float s8\(/.test(v) ? 'planta' : 'objeto' : /aI|aG/.test(a) ? 'planta' : /^aP,aN(,aC|,aA|$)/.test(a) ? 'rua' : !a && /ceu|nuvem/i.test(f) ? 'céu' : ''; };
const names = new WeakMap(), uniformLocations = new WeakMap();
export function instrument(f) {
  const s = f.match(/out vec4 (\w+)/); if (!s) return f;
  const insertAfter = (pattern, code) => { f = f.replace(pattern, m => m + code); };
  insertAfter(/float sombra\(vec3 P,vec3 N\)\{/, 'if((uTest&2)!=0)return 1.;'); insertAfter(/vec3 nevoa\(vec3 c,vec3 P\)\{/, 'if((uTest&4)!=0)return c;');
  insertAfter(/vec3 env\(vec3 d,float R\)\{/, 'if((uTest&8)!=0)return vec3(.2);'); insertAfter(/vec3 irr\(vec3 d\)\{/, 'if((uTest&8)!=0)return vec3(.2);');
  insertAfter(/void acesas\([^)]*\)\{E=Ef=B0=B1=vec3\(0\.\);/, 'if((uTest&16)!=0)return;');
  f = f.replace('if(acende>0.&&k.x>=0', 'if((uTest&64)==0&&acende>0.&&k.x>=0').replace('int nf=int(uC[37].w+.5);', 'int nf=(uTest&128)!=0?0:int(uC[37].w+.5);');
  insertAfter(/void esc[GL]?\(int l,vec2 p[^)]*\)\{/, 'if((uTest&256)!=0){mA=mB=vec4(.5);return;}'); insertAfter(/vec2 escL\(vec2 q\)\{/, 'if((uTest&256)!=0){mA=mB=vec4(.5);return vec2(.5);}');
  insertAfter(/void le\(int k,vec2 u\)\{/, 'if((uTest&32)!=0){mA=mB=vec4(.5);return;}'); insertAfter(/void esc_\(int l,vec2 p\)\{/, 'if((uTest&32)!=0){mA=mB=vec4(.5);return;}');
  return f.replace(/precision highp float;/, m => m + 'uniform highp int uTest;').replace(/void main\(\)/, 'void fullMain_()') + `\nvoid main(){if((uTest&1)!=0){${s[1]}=vec4(.2,.25,.3,1.);return;}fullMain_();}\n`;
}
export function registerProgram(p, v, f) { names.set(p, classify([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v, f)); }

export async function measureGpuCost({ canvas, gl, version, renderFrame, goTo, enterPlay, setScale, baseScale, release, screen }) {
  while (!window.READY) await wait(.1);
  release();
  const d = { s: false, t: false, c: false, q: '' }, activeNames = new Set(); let rule = null, framebuffer = null, viewport = [0, 0], shadowSize = 0, drawCount = 0;
  let depthTest = gl.isEnabled(gl.DEPTH_TEST); const updatePass = () => { d.s = !!framebuffer && viewport[0] === viewport[1] && viewport[0] >= 512; if (d.s) shadowSize = viewport[0]; d.c = !!framebuffer && !d.s && depthTest; d.t = !!framebuffer && !d.s && !depthTest; };
  const wrap = (k, f) => { const v = gl[k].bind(gl); gl[k] = (...a) => { f(...a); return v(...a); }; };
  const useProgram = gl.useProgram.bind(gl); gl.useProgram = p => { useProgram(p); if (!p) return; d.q = names.get(p) || ''; if (!uniformLocations.has(p)) uniformLocations.set(p, gl.getUniformLocation(p, 'uTest')); const l = uniformLocations.get(p); if (l) gl.uniform1i(l, d.s || rule?.de && rule.de !== d.q ? 0 : rule?.teste || 0); };
  wrap('bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) { framebuffer = f; updatePass(); } }); wrap('enable', x => { if (x === gl.DEPTH_TEST) { depthTest = true; updatePass(); } }); wrap('disable', x => { if (x === gl.DEPTH_TEST) { depthTest = false; updatePass(); } }); wrap('viewport', (x, y, w, h) => { viewport = [w, h]; updatePass(); });
  const allocate = gl.renderbufferStorageMultisample.bind(gl); let buffers = []; gl.renderbufferStorageMultisample = (a, n, ...r) => { const b = gl.getParameter(gl.RENDERBUFFER_BINDING); buffers = buffers.filter(x => x[0] !== b); buffers.push([b, n, r]); allocate(a, n, ...r); };
  wrap('deleteRenderbuffer', b => { buffers = buffers.filter(x => x[0] !== b); });
  const setSamples = n => { for (const [b, m, r] of buffers) { gl.bindRenderbuffer(gl.RENDERBUFFER, b); allocate(gl.RENDERBUFFER, n ?? m, ...r); } };
  const shouldDraw = () => { if (rule?.some?.(d)) return false; if (d.c) activeNames.add(d.q); drawCount++; return true; };
  const ruleApplies = () => !rule.de || rule.de === (d.s ? 'sombra' : d.c ? d.q : ''), drawsSingle = () => rule?.um && ruleApplies();
  const reduced = n => Math.max(3, Math.floor(n * rule.parte / 3) * 3), drawsFraction = () => rule?.parte && (d.s || d.c) && ruleApplies();
  const wrapDraw = (k, toSingle, toFraction) => { const v = gl[k].bind(gl); gl[k] = (...a) => { if (shouldDraw()) v(...(k === 'drawArrays' ? a : drawsSingle() ? toSingle(a) : drawsFraction() ? toFraction(a) : a)); }; };
  wrapDraw('drawElements', a => [a[0], 3, a[2], a[3]], a => [a[0], reduced(a[1]), a[2], a[3]]); wrapDraw('drawArrays'); wrapDraw('drawElementsInstanced', a => [a[0], 3, a[2], a[3], 1], a => [a[0], reduced(a[1]), a[2], a[3], a[4]]); wrapDraw('drawArraysInstanced', a => [a[0], a[1], 3, 1], a => [a[0], a[1], reduced(a[2]), a[3]]);
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) { const v = md.multiDrawElementsWEBGL.bind(md); md.multiDrawElementsWEBGL = (m, c, ...r) => { if (shouldDraw()) v(m, drawsSingle() ? new Int32Array(c.length).fill(3) : drawsFraction() ? Int32Array.from(c, reduced) : c, ...r); }; }
  const enable = gl.enable.bind(gl); gl.enable = x => { if (!rule?.firme || x !== gl.SAMPLE_ALPHA_TO_COVERAGE) enable(x); };
  window.PARADO = 1; let timeStep = 1 / 60, cpuMs = 0; const pixel = new Uint8Array(4), paint = (n = 1) => { const t = performance.now(); for (let i = 0; i < n; i++) renderFrame(timeStep); cpuMs = (performance.now() - t) / n; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return (performance.now() - t) / n; };
  const hiddenStyle = document.createElement('style'); hiddenStyle.textContent = 'body>:not(#game):not([data-measurement]),#game>:not(#tela){visibility:hidden!important}'; document.head.append(hiddenStyle);
  enterPlay();
  setScale(baseScale * .9); paint(); setScale(baseScale); paint();
  const median = l => l.sort((a, b) => a - b)[l.length >> 1];
  const applyRule = r => { rule = r; if (r.tesoura) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } if ('amostras' in r) setSamples(r.amostras); if (r.escala) setScale(baseScale * r.escala); };
  const clearRule = r => { if (r.tesoura) gl.disable(gl.SCISSOR_TEST); if ('amostras' in r) setSamples(); if (r.escala) setScale(baseScale); rule = null; };
  const measureFullFrame = async () => { const l = [], c = []; paint(3); for (let i = 0; i < PAIRS; i++) { l.push(paint(BATCH)); c.push(cpuMs); await wait(0); } return [median(l), median(c)]; };
  const compare = async r => {
    const rebuild = 'amostras' in r || r.escala, [pairs, batch] = rebuild ? REBUILD : [PAIRS, BATCH], ms = [], ratios = []; let t = 0;
    const paintWithRule = () => { applyRule(r); paint(rebuild ? 3 : 1); const m = paint(batch); clearRule(r); return m; }, paintFullFrame = () => { paint(rebuild ? 3 : 1); return paint(batch); };
    for (let i = 0; i < pairs && (rebuild || i < MIN_PAIRS || t < ENOUGH_MS); i++) { const ruleFirst = i % 2 ? paintWithRule() : 0, c = paintFullFrame(), s = i % 2 ? ruleFirst : paintWithRule(); ms.push(s); ratios.push(s / c); t += (s + c) * batch; await wait(0); }
    await wait(.1); return [median(ms), median(ratios)];
  };
  const mode = new URLSearchParams(location.search).get('custo'), parts = mode === 'triangulos' ? PARTS.filter(p => TRIANGLE_PARTS.includes(p[0])).sort((a, b) => TRIANGLE_PARTS.indexOf(a[0]) - TRIANGLE_PARTS.indexOf(b[0])).concat([['nada mudado, de novo', {}]]) : screen ? PARTS.filter(p => SHORT_PARTS.includes(p[0])) : mode === 'provas' ? TRIALS : PARTS, panel = document.createElement('div'); panel.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:11px/1.35 system-ui,sans-serif;padding:8px 16px;max-height:100%;overflow:auto'; panel.dataset.measurement = ''; if (!screen) document.body.append(panel);
  const T = [['tudo ligado, no começo'], ...parts.map(p => [p[0]]), ['tudo ligado, no fim'], ['só o processador']], setStatus = t => screen ? screen.step(t) : panel.textContent = t, record = (i, m, difference) => T[i].push(oneDecimal(1000 / m), oneDecimal(m), difference);
  for (const [place, x, z, yaw, hour] of PLACES) {
    setStatus(`Medindo ${place}`); timeStep = 1 / 60; goTo(x, z, yaw, hour); for (let i = 0; i < 400; i++) { paint(); if (i % 5 === 0) await wait(0); }
    timeStep = -1;
    record(0, (await measureFullFrame())[0], '');
    for (const [i, [part, r]] of parts.entries()) { const t = `${place}: ${part}`; setStatus(`Medindo ${t} (${i + 1} de ${parts.length})`); const [m, k] = await compare(r); record(i + 1, m, `${Math.round((k - 1) * 100)}%`); screen?.save(T, t); }
    const [m, c] = await measureFullFrame(); record(T.length - 2, m, ''); T.at(-1).push('', oneDecimal(c), `${Math.round(c / m * 100)}%`);
  }
  hiddenStyle.remove(); window.PARADO = 0; const resolution = `${canvas.width}×${canvas.height}`, note = `${resolution} · sombra ${shadowSize}`; window.CUSTO_ = { T, nomes: [...activeNames], pontos: resolution };
  if (screen) return screen.finish(T, note);
  panel.textContent = ''; panel.style.inset = '0'; const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums';
  for (const [i, l] of [['', ...PLACES.flatMap(l => [`${l[0]}, fps`, 'ms', 'diferença'])], ...T].entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 10px 0 0;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); }
  const p = document.createElement('div'); p.textContent = `Tempo até a placa terminar o quadro, e os quadros por segundo que ele daria sem o limite da tela. Diferença no tempo: contra o quadro inteiro, em pares alternados. ${note} · Blood ${version}`; panel.append(q, p);
}
