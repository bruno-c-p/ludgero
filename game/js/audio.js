// Som do jogo. Quase nada é gravação: os sons são calculados em som/sons.js (batidas, passos, sinos, bichos, chuva) e o motor
// é sintetizado ao vivo em som/motor.js. Este arquivo cuida de onde cada som está no mundo: distância, lado, abafamento
// atrás de parede e dentro do carro, eco da praça e da igreja, e a mistura dos volumes.
// A exceção são as falas dos pedestres: vozes sintetizadas fora do jogo e guardadas em voz/ (ver falas.js).
import { semMotor } from './pedalada.js'; import { posicao } from './falas.js'; import { FROTA } from './frota/catalogo.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + (b - a) * Math.random();
export const audio = { on: false, pronto: null };

// ---------- volumes do jogador, guardados no navegador ----------
const PADRAO = { geral: .8, veic: 1, amb: 1, gente: 1, menu: 1, mudo: 0 };
let cfg = { ...PADRAO }; try { cfg = { ...PADRAO, ...JSON.parse(localStorage.getItem('gtasl_som') || '{}') }; } catch { }
export const som = {
  cfg, ajusta(k, v) { cfg[k] = +v; try { localStorage.setItem('gtasl_som', JSON.stringify(cfg)); } catch { } aplica(); },
};
function aplica() { if (!A) return; const t = A.currentTime; saida.gain.setTargetAtTime(cfg.mudo ? 0 : cfg.geral ** 1.6, t, .03); for (const k in G) { G[k].gain.setTargetAtTime(cfg[k] ** 1.6, t, .03); REV[k]?.gain.setTargetAtTime(cfg[k] ** 1.6, t, .03); } }

// ---------- forja: os sons são gerados uma vez, num worker, enquanto o jogo carrega ----------
const BRUTO = {}, BUF = {}, VAR = {}, ULT = {}; let fimForja; const forjado = new Promise(r => fimForja = r);
function recebe(m) { BRUTO[m.n] = m; const q = /^(.*?)(\d+)$/.exec(m.n); if (q) VAR[q[1]] = Math.max(VAR[q[1]] || 0, +q[2] + 1); if (A) monta(m.n); }
function monta(n) { const { d, d2, sr } = BRUTO[n]; if (!d) return; BRUTO[n] = { n }; const b = A.createBuffer(d2 ? 2 : 1, d.length, sr); b.copyToChannel(d, 0); if (d2) b.copyToChannel(d2, 1); BUF[n] = b; if (n.startsWith('ir_')) sala(n); }
async function naMao() { const { R } = await import('./som/sons.js'), { SR } = await import('./som/dsp.js'); for (const n in R) if (!BRUTO[n]) { const o = R[n](); recebe({ n, d: o.d || o, d2: o.d2, sr: o.sr || SR }); await new Promise(r => setTimeout(r)); } fimForja(); }
(function forja() { try { const w = new Worker(new URL('./som/forja.js', import.meta.url), { type: 'module' }); w.onmessage = e => { if (e.data.fim) { w.terminate(); fimForja(); } else recebe(e.data); }; w.onerror = () => { w.terminate(); naMao(); }; w.postMessage(1); } catch { naMao(); } })();

// ---------- o grafo ----------
let A, saida, mundoG, G = {}, REV = {}, CONV = {}, POOL = [], M = {};
const L = { x: 0, y: 0, z: 0, cab: 0, int: 0 };   // o ouvinte: a câmera; cab = dentro do carro fechado, int = dentro da igreja
const gn = (v = 1) => { const g = A.createGain(); g.gain.value = v; return g; };
const set = (p, v, tc = .06) => p.setTargetAtTime(v, A.currentTime, tc);
// o jogo entrega aqui o que o som precisa saber do mundo: surf(x,z), ray(...) de parede, arvores(x,z,raio), torre [x,y,z]
export function ligaSom(m) { Object.assign(M, m); }
function sala(n) {   // o reverberador exige a taxa do contexto: reamostra a resposta da sala
  const k = n.slice(3), c = CONV[k]; if (!c || c.buffer) return; const b = BUF[n], q = b.sampleRate / A.sampleRate, N = Math.floor(b.length / q), o = A.createBuffer(2, N, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), e = o.getChannelData(ch); for (let i = 0; i < N; i++) { const x = i * q, j = x | 0; e[i] = d[j] + (d[Math.min(j + 1, d.length - 1)] - d[j]) * (x - j); } } c.buffer = o;
}

export function initAudio(ctx) {
  if (A) { if (A.state === 'suspended') A.resume?.(); return; }
  try { A = ctx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch { return; }
  saida = gn(0); const lim = A.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .18; saida.connect(lim); lim.connect(A.destination);
  mundoG = gn(0); mundoG.connect(saida);
  for (const k of ['veic', 'amb', 'gente', 'menu']) { G[k] = gn(1); G[k].connect(k === 'menu' ? saida : mundoG); }
  // eco: a praça ao ar livre e a nave da igreja; cada grupo manda para os dois e o lugar do ouvinte escolhe
  for (const k of ['rua', 'igreja']) { const c = CONV[k] = A.createConvolver(), g = gn(k === 'rua' ? 1 : 0); c.connect(g); g.connect(mundoG); c.g = g; }
  for (const k of ['veic', 'amb', 'gente']) { REV[k] = gn(1); REV[k].connect(CONV.rua); REV[k].connect(CONV.igreja); }
  for (let i = 0; i < 22; i++) POOL.push(new Voz('gente'));
  for (const n in BRUTO) monta(n);
  const li = A.listener; if (li.upX) { li.upX.value = 0; li.upY.value = 1; li.upZ.value = 0; }
  audio.pronto = Promise.all([forjado, A.audioWorklet ? A.audioWorklet.addModule(new URL('./som/motor.js', import.meta.url)).then(() => { motores(); }).catch(e => console.warn('motor sem som:', e)) : 0]);
  ambiente(); aplica(); audio.on = true;
}

// Uma voz é um ponto no mundo: volume, abafador e posição. O abafador fecha com a distância (o ar come o agudo),
// atrás de parede, com o ouvinte dentro do carro e entre dentro e fora da igreja.
class Voz {
  constructor(grupo, ref = 5, rev = .12) {
    this.g = gn(1); this.lp = A.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = .5; const p = this.pan = A.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1; p.maxDistance = 20000;
    this.o = gn(1); this.s = gn(rev); this.g.connect(this.lp); this.lp.connect(p); p.connect(this.o); this.o.connect(this.s); this.ate = 0; this.oc = 0; this.ot = 0; this.liga(grupo);
  }
  liga(grupo) { if (this.gr === grupo) return this; if (this.gr) { this.o.disconnect(G[this.gr]); this.s.disconnect(); } this.gr = grupo; this.o.connect(G[grupo]); this.s.connect(REV[grupo]); return this; }
  poe(x, y, z, { ja, interno, ocl } = {}) {
    const t = A.currentTime, p = this.pan, d = this.d = Math.hypot(x - L.x, y - L.y, z - L.z);
    if (p.positionX) { if (ja) { p.positionX.cancelScheduledValues(t); p.positionY.cancelScheduledValues(t); p.positionZ.cancelScheduledValues(t); p.positionX.setValueAtTime(x, t); p.positionY.setValueAtTime(y, t); p.positionZ.setValueAtTime(z, t); } else { p.positionX.setTargetAtTime(x, t, .03); p.positionY.setTargetAtTime(y, t, .03); p.positionZ.setTargetAtTime(z, t, .03); } } else p.setPosition(x, y, z);
    if (ocl === undefined) { if (t > this.ot) { this.ot = t + .3 + Math.random() * .2; this.oc = tapado(x, y, z, d); } ocl = this.oc; }
    let fc = 20000 * Math.exp(-d / 180), k = 1;
    if (!interno) { if (L.cab) { fc = Math.min(fc, 2000); k *= .6; } if (M.surf && (M.surf(x, z) === 5 ? 1 : 0) !== L.int) { fc = Math.min(fc, 1300); k *= .5; } else if (ocl) { fc = Math.min(fc, 1600); k *= .6; } }
    fc = Math.max(500, fc); if (ja) { this.lp.frequency.cancelScheduledValues(t); this.lp.frequency.setValueAtTime(fc, t); this.o.gain.cancelScheduledValues(t); this.o.gain.setValueAtTime(k, t); } else { this.lp.frequency.setTargetAtTime(fc, t, .1); this.o.gain.setTargetAtTime(k, t, .1); }
    return this;
  }
}
const tapado = (x, y, z, d) => d > 6 && d < 260 && M.ray ? (M.ray(L.x, L.y, L.z, x, y + .4, z) < .96 ? 1 : 0) : 0;
// toca um som num ponto do mundo. Sons com variações (passo_grama0..3) sorteiam uma diferente da última.
function toca(nome, x, y, z, o = {}) {
  if (!audio.on) return; let n = nome; const nv = VAR[nome]; if (nv) { let k; do k = Math.random() * nv | 0; while (nv > 1 && k === ULT[nome]); ULT[nome] = k; n = nome + k; }
  const b = BUF[n]; if (!b) return; const { vol = 1, tom = 1, jit = .05, grupo = 'gente', ref = 5, rev = .12, max = 260, em = 0, interno } = o;
  const d = Math.hypot(x - L.x, y - L.y, z - L.z); if (d > max) return; const t0 = A.currentTime; let v = POOL[0];
  for (const q of POOL) { if (q.ate <= t0) { v = q; break; } if (q.ate < v.ate) v = q; }
  if (v.src) { try { v.src.stop(); } catch { } v.src.disconnect(); }
  v.liga(grupo); v.pan.refDistance = ref; v.s.gain.value = rev; v.poe(x, y, z, { ja: 1, interno, ocl: tapado(x, y, z, d) });
  const s = v.src = A.createBufferSource(), r = tom * (1 + (Math.random() * 2 - 1) * jit), t = t0 + em + Math.min(2.5, d / 343);   // o som demora a chegar
  s.buffer = b; s.playbackRate.value = r; v.g.gain.cancelScheduledValues(t0); v.g.gain.setValueAtTime(vol, t0); s.connect(v.g); s.start(t); v.ate = t + b.duration / r + .05; return v;
}
// som sem lugar (menu)
function toca2(nome, vol = 1, grupo = 'menu', tom = 1) { if (!audio.on) return; const b = BUF[nome]; if (!b) return; const s = A.createBufferSource(), g = gn(vol); s.buffer = b; s.playbackRate.value = tom; s.connect(g); g.connect(G[grupo]); s.start(); s.onended = () => g.disconnect(); }
// som que toca em laço; só começa quando o buffer existe
class Laco {
  constructor(nome, dst, v = 0) { this.nome = nome; this.g = gn(v); this.g.connect(dst); this.v = v; }
  vol(v, tc = .12, tom) { if (!this.src) { const b = BUF[this.nome]; if (!b || (v <= 0 && this.v <= 0)) { this.v = v; return; } const s = this.src = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(this.g); s.start(0, Math.random() * b.duration); } if (v !== this.v) { this.v = v; set(this.g.gain, v, tc); } if (tom) set(this.src.playbackRate, tom, .08); }
}
// leito: som de fundo sem ponto certo (chuva, grilos ao longe), aberto nos dois lados
class Leito {
  constructor(nome, grupo = 'amb') { this.lp = A.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = .5; this.lp.connect(G[grupo]); this.l = []; for (const p of [-.65, .65]) { const sp = A.createStereoPanner ? A.createStereoPanner() : gn(); if (sp.pan) sp.pan.value = p; sp.connect(this.lp); this.l.push(new Laco(nome, sp)); } }
  vol(v, tc = .3, tom) { for (const l of this.l) l.vol(v, tc, tom); } corte(f) { set(this.lp.frequency, f, .15); }
}

// ---------- veículos ----------
const GIRO = { fusca: [850, 4500, .8], gol: [850, 6200, .7], focus: [750, 6500, .6], sandero: [780, 6400, .66], onix: [830, 6300, .62], p307: [800, 6500, .62], opala: [720, 4900, .8], hilux: [740, 4100, .8], moto: [1400, 8000, .5], xre: [1300, 7800, .62], dois: [1500, 7200, .55], eletrica: [0, 1000, .16], biz: [1400, 8200, .42], grande: [650, 2600, .7] }; for (const k in FROTA) if (FROTA[k].giro) GIRO[FROTA[k].som] = FROTA[k].giro;   // [lenta, corte de giro, volume]
const tipoDe = v => !v || v.dmg >= 1 || semMotor(v) ? null : FROTA[v.kind]?.som || (v.moto ? 'moto' : v.big ? 'grande' : 'fusca');
// quanto a boca abre a cada 20 ms: o volume da própria gravação, medido uma vez por frase. Devolve uma função que diz o valor de agora, de 0 a 1, ou -1 quando acabou
function boca(b, fim) {
  if (!b.boca) { const d = b.getChannelData(0), n = b.sampleRate * .02 | 0, e = b.boca = new Float32Array(Math.ceil(d.length / n)); let m = 1e-4; for (let i = 0; i < e.length; i++) { let s = 0, k = 0; for (let j = i * n; j < Math.min(d.length, i * n + n); j += 3, k++) s += d[j] * d[j]; e[i] = Math.sqrt(s / Math.max(1, k)); m = Math.max(m, e[i]); } for (let i = 0; i < e.length; i++) e[i] = Math.min(1, Math.max(0, e[i] / m - .06) * 1.35) ** .8; }
  return () => { const t = A.currentTime - (fim - b.duration); return t > b.duration ? -1 : t < 0 ? 0 : b.boca[t / .02 | 0] || 0; };
}
let DIZ = null, FALANDO = 0; let SL = null, PN, BZ = [], SI = [], CAT, RP;
function motores() {
  SL = []; for (let i = 0; i < 5; i++) { const v = new Voz('veic', 6, .06), n = new AudioWorkletNode(A, 'motor', { numberOfInputs: 0, outputChannelCount: [1], processorOptions: { tipo: 'fusca', sem: i + 3 } }), g = gn(0); n.connect(g); g.connect(v.g); const P = n.parameters; SL.push({ v, n, g, rpm: P.get('rpm'), carga: P.get('carga'), arr: P.get('arr'), fogo: P.get('fogo'), tipo: 'fusca', car: null, rol: i ? new Laco('rola_asfalto', v.g) : null, ate: 0, ur: 0, troca: 0 }); }
  const v = new Voz('veic', 6, .05); PN = { v, asfalto: new Laco('rola_asfalto', v.g), lajota: new Laco('rola_lajota', v.g), terra: new Laco('rola_terra', v.g), der: new Laco('derrapa', v.g), dert: new Laco('derrapa_terra', v.g) };
  const w = new Voz('veic', 6, .1); RP = { v: w, l: new Laco('raspa', w.g) };
  const c = new AudioWorkletNode(A, 'catraca', { numberOfInputs: 0, outputChannelCount: [1] }), cv = new Voz('veic', 4, .05), cg = gn(0); c.connect(cg); cg.connect(cv.g); CAT = { v: cv, g: cg, vel: c.parameters.get('vel'), pedal: c.parameters.get('pedal') };
  for (let i = 0; i < 3; i++) { const v = new Voz('veic', 9, .22); BZ.push({ v, l: new Laco('buzina', v.g), car: null }); }
  for (let i = 0; i < 2; i++) { const v = new Voz('veic', 14, .3); SI.push({ v, l: new Laco('sirene', v.g), car: null }); }
}
const poeCarro = (vz, c, interno) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), tr = c.big || c.moto ? 0 : -1.5; vz.poe(c.x + s * tr, c.y + .6, c.z + k * tr, { interno }); };
function trocaTipo(s, tipo) { if (s.tipo !== tipo) { s.tipo = tipo; s.n.port.postMessage({ tipo }); } }
function desliga(s, t) { for (const p of [s.g.gain, s.fogo, s.rpm, s.arr]) p.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t + .25, .12); s.fogo.setValueAtTime(0, t); s.rpm.setTargetAtTime(120, t, .22); s.arr.setValueAtTime(0, t); s.car = null; }
function giroDe(s, c) { const [lenta, corte] = GIRO[s.tipo], r = c.rpm ?? .12 + clamp(c.speed / 30) * .6; return lerp(lenta, corte, clamp((r - .12) / .88)); }
let tVez = 0; const surfMole = c => { const s = M.surf ? M.surf(c.x, c.z) : 1; return s === 0 || s === 3; };
function veiculos(o, dt) {
  if (!SL) return; const t = A.currentTime, v = o.estado === 'play' ? o.v : null, tipo = tipoDe(v), s0 = SL[0], dentro = !!(v && o.fp);
  // o carro do jogador: dá a partida ao entrar e morre ao sair
  if (s0.car !== (tipo ? v : null)) {
    if (s0.car) desliga(s0, t);
    if (tipo) {
      trocaTipo(s0, tipo); s0.car = v; const [lenta, , vol] = GIRO[tipo]; for (const p of [s0.g.gain, s0.rpm, s0.fogo, s0.arr, s0.carga]) p.cancelScheduledValues(t); s0.g.gain.setTargetAtTime(vol, t, .03); s0.carga.setValueAtTime(0, t);
      if (v.speed > 3 || !lenta) { s0.rpm.setValueAtTime(lenta, t); s0.fogo.setValueAtTime(1, t); s0.arr.setValueAtTime(0, t); s0.ate = t; }
      else if (v.S.pedala) {   // pega no tranco: a roda gira o motor, a vela falha umas vezes e firma
        s0.arr.setValueAtTime(0, t); s0.rpm.setValueAtTime(lenta * .7, t); s0.rpm.linearRampToValueAtTime(lenta * 1.5, t + .5); s0.fogo.setValueAtTime(.35, t); s0.fogo.linearRampToValueAtTime(1, t + .55); s0.carga.setValueAtTime(.7, t); s0.ate = t + .55;
      }
      else {   // o arranque gira o motor, os cilindros pegam aos poucos, o giro sobe e assenta na lenta
        const a = t + .28, d = .55 + Math.random() * .3; s0.arr.setValueAtTime(0, t); s0.arr.setValueAtTime(1, a); s0.arr.setValueAtTime(1, a + d); s0.arr.linearRampToValueAtTime(0, a + d + .08); s0.fogo.setValueAtTime(0, t); s0.fogo.setValueAtTime(0, a + d - .28); s0.fogo.linearRampToValueAtTime(1, a + d);
        s0.rpm.setValueAtTime(0, t); s0.rpm.setValueAtTime(lenta * .25, a); s0.rpm.setValueAtTime(lenta * .25, a + d); s0.rpm.linearRampToValueAtTime(lenta * 1.6, a + d + .35); s0.rpm.setTargetAtTime(lenta, a + d + .4, .3); s0.carga.setValueAtTime(.5, a + d); s0.carga.setTargetAtTime(0, a + d + .35, .1); s0.ate = a + d + .9;
      }
    }
  }
  if (tipo) {
    poeCarro(s0.v, v, dentro); if (t >= s0.ate) { const r = v.rpm ?? 0, ld = clamp(Math.abs(v.th || 0)); if (r < s0.ur - .025 && ld > .2) s0.troca = t + .16; s0.ur = r; set(s0.rpm, giroDe(s0, v), .035); set(s0.carga, t < s0.troca ? 0 : ld, .03); }   // giro despencou com o pé embaixo: trocou de marcha
    set(s0.v.lp.frequency, dentro ? 3200 : 20000, .1);
  }
  // pneus do jogador: rodagem conforme o chão, derrapagem conforme o quanto escorrega
  const roda = v && (v.air ?? 0) < .15 ? v : null, vel = roda ? roda.speed : 0, sf = roda && M.surf ? M.surf(roda.x, roda.z) : 1, chao = sf === 3 || sf === 0 ? 'terra' : sf === 2 || sf === 8 || sf === 4 ? 'lajota' : 'asfalto', fino = roda && (roda.bici || roda.moto) ? .35 : 1;
  if (roda) PN.v.poe(roda.x, roda.y + .2, roda.z, { interno: dentro });
  const gr = clamp(vel / 30) ** 1.2 * .75 * fino * (1 + (o.chuva || 0) * .5), tr = .6 + vel / 40; for (const k of ['asfalto', 'lajota', 'terra']) PN[k].vol(k === chao ? gr : 0, .12, tr);
  const sk = roda ? clamp(roda.skid || 0) : 0, mole = chao === 'terra'; PN.der.vol(mole ? 0 : sk ** 1.3 * .55 * fino * (1 - (o.chuva || 0) * .6), .05, .88 + sk * .2 + vel / 200); PN.dert.vol(mole ? sk * .9 : sk * (o.chuva || 0) * .5, .06, .8 + vel / 60);
  // grau: a rabeta de quem estiver raspando mais perto
  let rp = v?.raspa ? v : null, rd = 60; if (!rp && o.estado === 'play') for (const c of o.carros || []) if (c.raspa) { const d = Math.hypot(c.x - L.x, c.z - L.z); if (d < rd) { rd = d; rp = c; } } if (rp) RP.v.poe(rp.x, rp.y + .2, rp.z, { interno: rp === v && dentro }); RP.l.vol(rp ? rp.raspa * (surfMole(rp) ? .2 : .6) : 0, .04, rp ? .8 + rp.speed / 45 : 1);
  // bicicleta: catraca solta quando não pedala
  const bi = v && semMotor(v) ? v : null; set(CAT.g.gain, bi ? 1.3 : 0, .1); if (bi) { CAT.v.poe(bi.x, bi.y + .4, bi.z); set(CAT.vel, bi.speed, .05); set(CAT.pedal, bi.th > 0 ? 1 : 0, .05); } else set(CAT.vel, 0, .05);
  // os outros: os quatro motores ligados mais perto
  if (t > tVez) {
    tVez = t + .4; const perto = []; if (o.estado === 'play') for (const c of o.carros || []) { if (c === v || !tipoDe(c) || !(c.ai || c.drv || c.rider || c.remoto) || c.sleep) continue; const d = Math.hypot(c.x - L.x, c.z - L.z); if (d < 90) perto.push([d, c]); } perto.sort((a, b) => a[0] - b[0]); const quer = perto.slice(0, 4).map(q => q[1]);
    for (let i = 1; i < 5; i++) { const s = SL[i]; if (s.car && !quer.includes(s.car)) { s.g.gain.setTargetAtTime(0, t, .15); s.rol.vol(0, .2); s.car = null; } }
    for (const c of quer) { if (SL.some(s => s.car === c)) continue; const s = SL.slice(1).find(q => !q.car); if (!s) break; s.car = c; trocaTipo(s, tipoDe(c)); s.fogo.setValueAtTime(1, t); s.arr.setValueAtTime(0, t); s.rpm.setValueAtTime(GIRO[s.tipo][0], t); s.v.poe(c.x, c.y + .6, c.z, { ja: 1 }); }
  }
  for (let i = 1; i < 5; i++) { const s = SL[i], c = s.car; if (!c) continue; if (c.gone || !tipoDe(c)) { s.g.gain.setTargetAtTime(0, t, .1); s.rol.vol(0, .2); s.car = null; continue; } poeCarro(s.v, c); set(s.g.gain, GIRO[s.tipo][2] * .8, .15); set(s.rpm, giroDe(s, c), .05); set(s.carga, clamp(c.th || 0), .05); s.rol.vol(clamp(c.speed / 30) ** 1.2 * .7, .15, .6 + c.speed / 40); }
  // buzinas: a do jogador, a de quem está preso no trânsito e a dos amigos
  const bz = []; if (v && o.buzina) bz.push(v); if (o.honk && o.estado === 'play') { let b = o.honkV, bd = 60; if (!b) for (const c of o.carros || []) { if (!c.ai || c === v) continue; const d = Math.hypot(c.x - L.x, c.z - L.z); if (d < bd) { bd = d; b = c; } } if (b) bz.push(b); } for (const c of o.carros || []) if (c.buz && c !== v) bz.push(c);
  for (const h of BZ) if (h.car && !bz.includes(h.car)) { h.l.vol(0, .02); h.car = null; }
  for (const c of bz) { if (c.bici) { if (!c._tr) toca('campainha', c.x, c.y + 1, c.z, { vol: .5, grupo: 'veic', ref: 5, jit: .01 }); continue; } if (BZ.some(h => h.car === c)) continue; const h = BZ.find(q => !q.car); if (!h) break; h.car = c; h.v.poe(c.x, c.y + .7, c.z, { ja: 1 }); h.l.vol(.5, .008, c.moto ? 1.26 : c.big ? .72 : c.cop ? 1.06 : 1); }
  for (const c of o.carros || []) if (c.bici) c._tr = bz.includes(c);
  for (const h of BZ) if (h.car) h.v.poe(h.car.x + Math.sin(h.car.yaw) * 1.6, h.car.y + .7, h.car.z + Math.cos(h.car.yaw) * 1.6, { interno: dentro && h.car === v });
  // sirenes
  const si = []; if (o.estado === 'play') for (const c of o.carros || []) if ((c.cop || c.remoto) && c.siren && c.dmg < 1) si.push([Math.hypot(c.x - L.x, c.z - L.z), c]); si.sort((a, b) => a[0] - b[0]);
  SI.forEach((h, i) => { const c = si[i] && si[i][0] < 400 ? si[i][1] : null; if (c) { h.v.poe(c.x, c.y + 1.5, c.z); h.l.vol(.45, .1, i ? 1.04 : 1); } else h.l.vol(0, .2); });
}

// zumbido de drone: uma voz por aparelho (q guarda a dele), calada quando ele está guardado
// som de carro: uma voz por carro (q guarda a dele). O pedaço vem pronto, em b; quem está na sala ouve todos no mesmo ponto da música
export function caixa(q, b, x, y, z, v, dentro) {
  if (!audio.on) return; if (!q.voz) q.voz = new Voz('veic', 7, .10);
  if (q.b !== b) { if (q.src) { q.src.stop(); q.src.disconnect(); } q.b = b; q.src = null; if (b) { const s = q.src = A.createBufferSource(); if (!b.pronto) { b.pronto = A.createBuffer(1, b.d.length, b.sr); b.pronto.copyToChannel(b.d, 0); b.d = null; } s.buffer = b.pronto; s.loop = true; s.connect(q.voz.g); s.start(0, Date.now() / 1000 % (b.pronto.length / b.sr)); } }
  if (b) { q.voz.poe(x, y, z, { interno: dentro }); set(q.voz.g.gain, v, .15); }
}
export function zumbido(q, x, y, z, v, tom) { if (!audio.on || !q.voz && v <= 0) return; if (!q.voz) { q.voz = new Voz('veic', 3, .08); q.laco = new Laco('drone', q.voz.g); } if (v > 0) q.voz.poe(x, y, z); q.laco.vol(v, .1, tom); }

// ---------- ambiente ----------
let AMB = null;
const AVES = [   // [som, volume, pausa entre cantos (s), quanto canta de dia, ao amanhecer e entardecer, de noite]
  ['sabia', .34, [4, 9], .35, 1, 0], ['bemtevi', .4, [5, 14], .8, .9, 0], ['pardal', .26, [1.5, 5], 1, .8, 0], ['rolinha', .4, [9, 20], .8, .4, 0],
  ['joaodebarro', .45, [14, 30], .6, .5, 0], ['queroquero', .4, [25, 60], .25, .5, .12], ['ticotico', .3, [5, 12], .5, .8, 0], ['corruira', .3, [6, 14], .6, .7, 0]];
function ambiente() {
  AMB = { chuva: new Leito('chuva'), pingos: new Leito('pingos'), teto: new Leito('teto'), grilos: new Leito('grilos'), vento: new Leito('vento'), rio: new Leito('rio'), arv: [], gri: [], aves: [], papo: [], tArv: 0, tAve: 0, tSapo: 0, raj: Math.random() * 100 };
  for (let i = 0; i < 3; i++) { const v = new Voz('amb', 9, .1); AMB.arv.push({ v, l: new Laco('folhas', v.g), p: null, f: Math.random() * 9 }); }
  for (let i = 0; i < 3; i++) { const v = new Voz('amb', 4, .08); AMB.gri.push({ v, l: new Laco('grilo' + i, v.g), p: null, cala: 0 }); }
  for (let i = 0; i < 2; i++) { const v = new Voz('gente', 2.5, .4); AMB.papo.push({ v, l: new Laco('conversa' + i, v.g), ped: null }); }
}
const ondinha = t => .5 + .25 * Math.sin(t * .37) + .15 * Math.sin(t * .83 + 1.3) + .1 * Math.sin(t * 1.71 + 4);   // rajadas: 0..1, sem repetir tão cedo
function lugarVerde(r0, r1) { for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, r = rnd(r0, r1), x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r, s = M.surf ? M.surf(x, z) : 0; if (s === 0 || s === 8 || s === 3) return [x, M.H ? M.H(x, z) : L.y - 1.5, z]; } return null; }
function poleiro() { const a = M.arvores ? M.arvores(L.x, L.z, 70) : []; if (a.length) { const t = a[Math.random() * a.length | 0]; return [t[0] + rnd(-2, 2), (M.H ? M.H(t[0], t[2]) : t[1] || 0) + rnd(4, 9), t[2] + rnd(-2, 2)]; } const g = Math.random() * 6.283, r = rnd(15, 60); return [L.x + Math.sin(g) * r, L.y + rnd(3, 8), L.z + Math.cos(g) * r]; }
function natureza(o, dt) {
  const t = A.currentTime, ch = o.chuva || 0, noite = o.noite || 0, h = o.hora ?? 12, fora = 1 - L.int, tampa = L.cab || L.int ? 1 : 0, corte = L.int ? 900 : L.cab ? 1800 : 20000;
  // chuva: o chiado geral, os pingos de perto e, dentro do carro, o tambor do teto
  AMB.chuva.vol(ch ** 1.5 * .5 * (tampa ? .55 : 1), .5); AMB.chuva.corte(corte); AMB.pingos.vol(clamp(ch * 1.6) * .32 * (tampa ? 0 : 1), .5); AMB.teto.vol(L.cab ? ch * .55 : o.v && !o.v.bici && !o.v.moto ? ch * .18 : 0, .3);
  // vento: sopro grave conforme o tempo e a velocidade; folhas nas três árvores mais perto, cada uma com a sua rajada
  const raj = ondinha(t * .6 + AMB.raj), base = (.22 + ch * .5) * (.35 + .65 * raj); AMB.vento.vol((base * .22 + clamp(o.vento || 0) * .5) * (L.int ? .2 : 1), .4, 1 + clamp(o.vento || 0) * .5); AMB.vento.corte(L.int ? 500 : L.cab ? 1200 : 20000);
  if (t > AMB.tArv) { AMB.tArv = t + 1.5; const a = (M.arvores ? M.arvores(L.x, L.z, 45) : []).map(q => [Math.hypot(q[0] - L.x, q[2] - L.z), q]).sort((p, q) => p[0] - q[0]), usa = []; for (const [, q] of a) { if (usa.every(u => Math.hypot(u[0] - q[0], u[2] - q[2]) > 7)) usa.push(q); if (usa.length === 3) break; } AMB.arv.forEach((e, i) => { const q = usa.find(u => e.p && u[0] === e.p[0] && u[2] === e.p[2]) || usa.find(u => !AMB.arv.some(w => w.p && w.p[0] === u[0] && w.p[2] === u[2])); e.p = q || null; }); }
  for (const e of AMB.arv) { if (!e.p) { e.l.vol(0, .8); continue; } e.v.poe(e.p[0], (M.H ? M.H(e.p[0], e.p[2]) : e.p[1] || 0) + 6, e.p[2]); e.l.vol((.2 + ch * .4) * (.25 + .75 * ondinha(t * .5 + e.f)) * .9, .5); }
  // rio
  AMB.rio.vol((o.rio || 0) * .3 * fora, .5);
  // pássaros: cada um escolhe um galho, canta de tempo em tempo e depois de um ou dois minutos vai embora
  const dia = 1 - noite, alva = Math.max(0, 1 - Math.abs(h - 6.3) / 1.6, 1 - Math.abs(h - 18.6) / 1.5), ativo = (o.estado === 'pause' ? 0 : 1) * (1 - clamp(ch * 1.8)) * clamp(dia + .15);
  if (t > AMB.tAve) {
    AMB.tAve = t + .5; AMB.aves = AMB.aves.filter(a => t < a.fim && Math.hypot(a.p[0] - L.x, a.p[2] - L.z) < 110);
    if (AMB.aves.length < 5 && ativo > .05) { const pesos = AVES.map(a => lerp(a[3], a[4], alva) * dia + a[5] * noite), tot = pesos.reduce((p, q) => p + q, 0); let r = Math.random() * tot, k = 0; while (k < AVES.length - 1 && (r -= pesos[k]) > 0) k++; if (pesos[k] > 0 && Math.random() < .25 * (.3 + .7 * Math.max(alva, dia * .5) + noite * .1) && !AMB.aves.some(a => a.k === k && AVES[k][2][0] > 8)) AMB.aves.push({ k, p: poleiro(), prox: t + rnd(.3, 4), fim: t + rnd(40, 130), tom: rnd(.95, 1.06) }); }
    for (const a of AMB.aves) if (t > a.prox) { const [nome, vol, [p0, p1]] = AVES[a.k]; a.prox = t + rnd(p0, p1) / (.5 + alva); if (Math.random() < ativo) toca(nome, a.p[0], a.p[1], a.p[2], { vol: vol * rnd(.7, 1), tom: a.tom, jit: .015, grupo: 'amb', ref: 14, rev: .3, max: 160 }); }
  }
  // noite: fundo de grilos, três grilos de perto no mato (que se calam se chegar perto) e sapos quando chove
  const ng = noite * (1 - ch * .7) * fora; AMB.grilos.vol(ng * .34, 1.5); AMB.grilos.corte(corte);
  for (const g of AMB.gri) { if (ng > .05 && (!g.p || Math.hypot(g.p[0] - L.x, g.p[2] - L.z) > 45)) g.p = lugarVerde(7, 30); if (!g.p || ng <= .05) { g.l.vol(0, 1); continue; } const d = Math.hypot(g.p[0] - (o.P?.x ?? L.x), g.p[2] - (o.P?.z ?? L.z)); if (d < 3.5) g.cala = t + rnd(4, 9); g.v.poe(g.p[0], g.p[1] + .1, g.p[2]); g.l.vol(t < g.cala ? 0 : ng * .5, t < g.cala ? .05 : .8); }
  if (noite > .5 && ch > .15 && t > AMB.tSapo) { AMB.tSapo = t + rnd(1.5, 6); const p = lugarVerde(12, 50); if (p) toca(Math.random() < .6 ? 'ra' : 'sapo', p[0], p[1] + .1, p[2], { vol: .3, grupo: 'amb', ref: 8, rev: .2, jit: .08 }); }
  if (DIZ) { if (A.currentTime > DIZ.ate || DIZ.v.ate !== DIZ.ate || DIZ.p.gone) DIZ = null; else DIZ.v.poe(DIZ.p.x, DIZ.p.y + 1.6, DIZ.p.z); } // a voz anda junto com quem fala
  // conversa: sai de quem está de papo na praça
  const papo = []; if (o.estado !== 'menu') for (const p of o.peds || []) { if (p.st !== 'chat' || p.down > 0) continue; const d = Math.hypot(p.x - L.x, p.z - L.z); if (d < 40) papo.push([d, p]); } papo.sort((a, b) => a[0] - b[0]);
  AMB.papo.forEach((e, i) => { const q = papo.find(([, p]) => p === e.ped) || papo.find(([, p]) => !AMB.papo.some(w => w.ped === p)); e.ped = q ? q[1] : null; if (e.ped) { e.v.poe(e.ped.x, e.ped.y + 1.5, e.ped.z); e.l.vol(.24, .4); } else e.l.vol(0, .4); });
}
// passos dos outros: quem anda a menos de 15 m
const PISO = { 1: 'asfalto', 2: 'lajota', 3: 'terra', 4: 'calcada', 5: 'piso', 6: 'agua', 7: 'calcada', 8: 'lajota', 0: 'grama' };
function passoEm(x, y, z, sf, forca = 1, corre) { const p = PISO[sf] || 'calcada'; toca('passo_' + p, x, y + .05, z, { vol: (corre ? .55 : .4) * forca, ref: 5, rev: p === 'piso' ? .5 : .08, jit: .07, max: 40 }); if (M.molhado > .45 && p !== 'agua' && p !== 'piso') toca('passo_agua', x, y, z, { vol: .07 * forca, ref: 5, jit: .1, max: 25 }); }
function gente(o, dt) {
  if (o.estado !== 'play') return; let n = 0; for (const p of o.peds || []) { if (p.st !== 'walk' && p.st !== 'run') { continue; } const d = Math.hypot(p.x - L.x, p.z - L.z); if (d > 15) continue; if (++n > 5) break; const corre = p.st === 'run'; p._ps = (p._ps || Math.random()) + (corre ? 5.2 : 1.35) * dt / (corre ? 1.15 : .72); if (p._ps >= 1) { p._ps -= 1; passoEm(p.x, p.y, p.z, M.surf ? M.surf(p.x, p.z) : 4, .7, corre); } }
  const P = o.P; if (P?.h && P.h.pL !== gente.pl) { if (gente.pl !== undefined) toca('soco_ar', P.x, P.y + 1.3, P.z, { vol: .3, ref: 5, jit: .1 }); gente.pl = P.h.pL; }   // o braço corta o ar a cada soco
}

// ---------- o laço: chamado a cada quadro pelo jogo ----------
// o = { cam, P, v, carros, peds, chuva, noite, hora, estado, fp, buzina, honk, rio, vento, interior, dt }
export function tick(o) {
  if (!audio.on) return; const t = A.currentTime, dt = o.dt || 1 / 60; M.P = o.P; M.molhado = o.chuva || 0; M.hora = o.hora;
  if (o.cam) { const e = o.cam.matrixWorld.elements, li = A.listener; L.x = e[12]; L.y = e[13]; L.z = e[14]; if (li.positionX) { li.positionX.setTargetAtTime(L.x, t, .02); li.positionY.setTargetAtTime(L.y, t, .02); li.positionZ.setTargetAtTime(L.z, t, .02); li.forwardX.setTargetAtTime(-e[8], t, .02); li.forwardY.setTargetAtTime(-e[9], t, .02); li.forwardZ.setTargetAtTime(-e[10], t, .02); li.upX.setTargetAtTime(e[4], t, .02); li.upY.setTargetAtTime(e[5], t, .02); li.upZ.setTargetAtTime(e[6], t, .02); } else { li.setPosition(L.x, L.y, L.z); li.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); } }
  L.cab = o.estado === 'play' && o.fp && o.v && !o.v.moto && !o.v.bici ? 1 : 0; L.int = o.interior ? 1 : 0;
  set(CONV.igreja.g.gain, L.int ? 1.5 : 0, .3); set(CONV.rua.g.gain, L.int ? .2 : 1, .3);
  // no menu só o ambiente, mais baixo; na pausa tudo continua, abaixado
  const e = o.estado; set(mundoG.gain, e === 'play' ? 1 : e === 'pause' ? .3 : .55, .25); set(G.veic.gain, e === 'menu' ? 0 : cfg.veic ** 1.6, .2); set(G.gente.gain, e === 'menu' ? 0 : cfg.gente ** 1.6, .2);
  veiculos(o, dt); natureza(o, dt); gente(o, dt); sinos(t);
}

// ---------- sinos da Matriz ----------
// hora cheia: o sino grande bate as horas; às 6, 12 e 18 os três repicam depois. Fora de hora cheia, três toques de boas-vindas.
const FILA = []; const torre = () => M.torre || [0, 26, 0];
function sinos(t) { while (FILA.length && FILA[0][0] < t + .2) { const [em, n, vol] = FILA.shift(), p = torre(); toca('sino' + n, p[0], p[1], p[2], { vol, em: Math.max(0, em - t), grupo: 'amb', ref: 45, rev: .3, max: 2500, jit: .003 }); } }
function badala() {
  if (!audio.on || FILA.length) return; const t = A.currentTime + .1, h = M.hora ?? 12, cheia = Math.abs(h - Math.round(h)) < .03; let k = t;
  if (!cheia) { for (const n of [0, 2, 1]) { FILA.push([k, n, .75]); k += rnd(.85, 1); } return; }
  const n = (Math.round(h) % 12) || 12; for (let i = 0; i < n; i++) { FILA.push([k, 0, rnd(.75, .9)]); k += 1.95 + rnd(-.04, .04); }
  if ([6, 12, 18].includes(Math.round(h) % 24)) { k += 1.2; const fim = k + 14; for (const [s, per] of [[0, 1.42], [1, 1.23], [2, 1.07]]) for (let q = k + s * .37; q < fim; q += per * rnd(.97, 1.03)) FILA.push([q, s, rnd(.55, .8)]); FILA.sort((a, b) => a[0] - b[0]); }
}

// ---------- efeitos: quem chama não passa lugar quando é o próprio jogador ----------
const eu = (x, y, z, dy = 1) => x === undefined ? [M.P?.x ?? L.x, (M.P?.y ?? L.y) + dy, M.P?.z ?? L.z] : [x, y, z];
export const sfx = {
  step(sf, x, y, z) { const P = M.P, p = eu(x, y, z, 0); passoEm(p[0], p[1], p[2], sf, 1, x === undefined && P && Math.hypot(P.vx, P.vz) > 4.5); },
  // a porta do carro: abre ao começar a entrar, fecha ao sentar; ao sair, abre e fecha
  door(x, y, z) { const P = M.P, p = eu(x, y, z), v = P?.enter?.v || P?.car || P?.carona?.v, moto = v && (v.moto || v.bici); if (moto) return; const o = { vol: .55, grupo: 'veic', ref: 5, rev: .1, jit: .03 }; if (x === undefined && P?.enter) toca('porta_abre', ...p, o); else if (x === undefined && (P?.car || P?.carona)) toca('porta_fecha', ...p, { ...o, interno: 1 }); else { toca('porta_abre', ...p, o); toca('porta_fecha', ...p, { ...o, em: .5 }); } },
  soco_ar(x, y, z) { toca('soco_ar', x, y, z, { vol: .3, ref: 5, jit: .1 }); },
  punch(x, y, z) { const P = M.P, p = eu(x, y, z); if (x === undefined && P && P.vy < -8) toca('queda', ...p, { vol: .7, ref: 5 }); else toca('soco', ...p, { vol: .7, ref: 5, jit: .08 }); },
  baque(x, y, z, forca = 1) { toca('baque', ...eu(x, y, z), { vol: .8 * forca, ref: 7, jit: .08 }); },
  shot(x, y, z) { const p = eu(x, y, z, 1.4), meu = x === undefined; toca('tiro', ...p, { vol: 1, ref: 14, rev: .35, max: 1200, jit: .04 }); if (meu && M.surf && ![0, 3, 6].includes(M.surf(p[0], p[2]))) toca('capsula', p[0], p[1] - 1.35, p[2], { vol: .2, ref: 4, em: .42 + Math.random() * .15, jit: .06 }); },
  hit(x, y, z, lata) { toca(lata ? 'impacto_lata' : 'impacto', x, y, z, { vol: .5, ref: 6, max: 160, jit: .12 }); if (!lata && Math.random() < .15) toca('ricochete', x, y, z, { vol: .3, ref: 8, em: .02, jit: .2 }); },
  blip() { toca('tiro_seco', ...eu(), { vol: .5, ref: 5 }); },
  crash(vel = 8, x, y, z) { const p = eu(x, y, z, .6), n = vel < 6 ? 'leve' : vel < 12 ? 'media' : 'forte'; toca('batida_' + n, ...p, { vol: clamp(.45 + vel / 22, .45, 1), grupo: 'veic', ref: 9, rev: .25, max: 500, jit: .08, interno: x === undefined || (M.P?.car && Math.hypot(p[0] - M.P.x, p[2] - M.P.z) < 3) }); },
  gole(x, y, z) { toca('gole', x, y, z, { vol: .55, grupo: 'gente', ref: 5, jit: .06 }); },
  vidro(x, y, z, v = 1) { toca('vidro', x, y, z, { vol: .35 + .4 * v, grupo: 'veic', ref: 7, rev: .2, max: 200, jit: .1 }); },
  soluco(x, y, z) { toca('soluco', x, y, z, { vol: .5, grupo: 'gente', ref: 5, jit: .12 }); },
  bell() { badala(); },
  moo(x, y, z) { toca('vaca', ...eu(x, y, z), { vol: .7, grupo: 'amb', ref: 9, rev: .2, jit: .06 }); },
  // fala gravada de um pedestre: voz/<voz>/<nn>.mp3, baixada na primeira vez que alguém com aquela voz diz aquela frase. Uma de cada vez, para ninguém falar em cima do outro
  fala(voz, t, x, y, z, quem) {
    if (!audio.on) return; const i = posicao(voz, t); if (i < 0) return; const t0 = A.currentTime; if (Math.hypot(x - L.x, y - L.y, z - L.z) > 45 || t0 < FALANDO) return;
    const n = 'voz_' + voz + '_' + i, toc = () => { const b = BUF[n], t = A.currentTime; if (!b || t > t0 + 1 || t < FALANDO) return; FALANDO = t + b.duration + .35; const p = quem && !quem.gone ? quem : null, v = toca(n, p ? p.x : x, p ? p.y + 1.6 : y, p ? p.z : z, { vol: .9, ref: 4, rev: .16, jit: .015, max: 45 }); if (v && p) { DIZ = { v, p, ate: v.ate }; p.h.boca = boca(b, v.ate - .05); } };
    if (BUF[n]) return toc(); if (BUF[n] === undefined) { BUF[n] = null; fetch(new URL(`../voz/${voz}/${String(i).padStart(2, '0')}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => A.decodeAudioData(a)).then(b => { BUF[n] = b; toc(); }).catch(() => { delete BUF[n]; }); }
  },
  scream(x, y, z) { toca('grito', ...eu(x, y, z, 1.6), { vol: .55, ref: 6, rev: .2, jit: .06 }); },
  fail() { toca2('lascou', .8, 'gente'); const p = torre(); toca('sino0', L.x, L.y + 3, L.z, { vol: .35, tom: .5, jit: 0, grupo: 'gente', rev: .5 }); },
  thunder() { const a = Math.random() * 6.283, d = rnd(300, 1400); toca('trovao', L.x + Math.sin(a) * d, L.y + 300, L.z + Math.cos(a) * d, { vol: 1, grupo: 'amb', ref: 500, rev: .3, max: 5000, jit: .1 }); },
  splash(x, y, z) { toca('passo_agua', ...eu(x, y, z, 0), { vol: .6, ref: 6, tom: .7 }); },
  ui(n) { toca2('ui_' + n, n === 'foco' ? .5 : .6); }, coin() { }, ok() { },
};

// ---------- menu: os sons e a tela de volumes se ligam sozinhos ao que existir na página ----------
if (typeof document !== 'undefined') {
  const acorda = () => initAudio(); addEventListener('pointerdown', acorda, { capture: true }); addEventListener('keydown', acorda, { capture: true });
  const menu = document.getElementById('menu'); if (menu) {
    let ult = null; const foco = e => { const b = e.target.closest?.('button,input,[role=radio]'); if (b && b !== ult && menu.classList.contains('on')) { ult = b; sfx.ui('foco'); } };
    menu.addEventListener('pointerover', foco); menu.addEventListener('focusin', foco); menu.addEventListener('pointerleave', () => ult = null);
    menu.addEventListener('click', e => { const b = e.target.closest?.('button'); if (!b) return; initAudio(); sfx.ui(b.id === 'play' ? 'jogar' : b.hasAttribute('data-fechar') ? 'volta' : b.hasAttribute('data-tab') ? 'troca' : 'ok'); });
    menu.addEventListener('change', e => { if (e.target.matches?.('input[type=checkbox]')) sfx.ui('ok'); });
    for (const i of menu.querySelectorAll('[data-som]')) { const k = i.dataset.som, caixa = i.type === 'checkbox'; if (caixa) i.checked = !!cfg[k]; else i.value = cfg[k]; let tk = 0; i.addEventListener(caixa ? 'change' : 'input', () => { som.ajusta(k, caixa ? (i.checked ? 1 : 0) : i.value); if (!caixa && performance.now() > tk) { tk = performance.now() + 90; toca2('ui_foco', .5, k === 'geral' || !G[k] ? 'menu' : k); } }); }
  }
}
