// Física dos veículos de rua: pneu, peso, batida e moto. É arcade: as forças são de verdade, os números são de diversão.
// Convenção: giro cresce de z para x; frente = (sen, cos), lado = (cos, -sen). Forças por quilo (m/s²). Quem chama é veh.js.
import { clamp, damp } from './core.js'; import { W, H, surf, inside } from './world.js'; import { leve, impulso } from './pedalada.js';
const g0 = 9.8, ATR = [.56, 1, .88, .62, .95, .9, .3, 1, .9], CHUVA = [.35, .2, .32, .3, .25, .2, 0, .2, .3], MARCHA = [1.22, 1.12, 1, .88, .8];
export const TREME = [.9, 0, .3, 1, .06, 0, .3, 0, .12]; // quanto cada chão sacode a carroceria: grama, asfalto, lajota, terra…
export const solo = (sf, molhado) => ATR[sf] * (1 - molhado * CHUVA[sf]);
const pneu = a => Math.sin(1.5 * Math.atan(11 * a)); // cresce até uns 9 graus de escorregamento e depois solta devagar
const inercia = v => v.k2 ||= ((2 * v.hz) ** 2 + (2 * v.hx) ** 2) / 12 * v.J.inercia;
const marcha = (v, f) => { const q = Math.max(0, f) / v.S.v * 4.2, m = Math.min(4, Math.floor(q)), a = v.mar || 0; return m < a && q > a - .22 ? a : m; }; // só reduz com folga, senão fica trocando sem parar na ladeira
// ---------- o jeito de cada carro ----------
// Tudo aqui é opcional: a ficha do veículo traz só o que muda, em jeito: { … }. O que falta vale isto, que é o Fusca.
export const PADRAO = {
  mola: 74, amort: 6.2, curso: .085, // dureza (menos = balança devagar), amortecedor (menos = continua balançando), quanto a carroceria sobe e desce, em metros
  mergulho: 1, rola: 1, treme: 1,    // quanto afunda a frente na freada, quanto deita na curva (barra grossa = menos), quanto o chão ruim sacode
  peso: 0,                           // parte do peso no eixo da frente (.6 = tração dianteira comum); 0 calcula pela roda (zf)
  cg: .5,                            // altura do peso, em metros: quanto o peso muda de eixo na arrancada e na freada
  inercia: 1,                        // resistência a girar: menos = muda de direção na hora, mais = demora
  freio: 1, volante: 1,              // força do freio (1.2 já é disco nas quatro) e rapidez da direção
  frente: 1, tras: 1, solta: .8,     // aderência de cada eixo; o que sobra na traseira quando acelera de lado (menos = rabeia mais)
  morro: 0,                          // força a mais na subida: primeira curta, reduzida
  alta: 0,                           // quanto a traseira perde de aderência acima de 80 km/h (.15 = arisco na reta)
  piso: 1, vao: .15,                 // aderência que sobra em lajota, terra e grama; altura livre do chão, em metros: baixo raspa e perde velocidade em lombada e guia
  resiste: 1,                        // quanto aguenta de pancada
  quatro: 0,                         // 4x4: parte da força que vai para a frente (.4). Sem isto vale dianteira: 1 da ficha, ou traseira
  marchas: null,                     // relações de verdade, da primeira à última. Sem elas, cinco marchas iguais em velocidade
  torque: [.7, .92, 1, .96, .82],    // força do motor da lenta ao corte, em partes iguais. Só com marchas
  folga: 1.05, cambio: .17,          // giro que sobra na última marcha a toda; tempo da troca, em segundos
  turbo: null,                       // { ganho: quanto da força é dele, atraso: segundos para encher }
};
export const jeito = S => ({ ...PADRAO, ...S.jeito });
const giro = (v, f, m) => { const R = v.J.marchas; return Math.max(0, f) * R[m] / (v.S.v * v.J.folga * R[R.length - 1]); }; // 0 parado, 1 no corte
const curva = (T, x) => { x = clamp(x) * (T.length - 1); const i = Math.min(T.length - 2, Math.floor(x)); return T[i] + (T[i + 1] - T[i]) * (x - i); };
// escolhe a marcha: pé leve troca cedo, pé no fundo leva até perto do corte
function cambio(v, f, th, dt) { const R = v.J.marchas, pe = v.pe = damp(v.pe ?? 0, Math.max(0, th), 1.6, dt), T = .5 + .46 * pe; let m = Math.min(v.mar ?? 0, R.length - 1); if (v.corte > 0) return m; if (m < R.length - 1 && giro(v, f, m) > T) { m++; if (th > 0) v.corte = v.J.cambio; } else if (m > 0 && giro(v, f, m - 1) < T * .8) m--; return v.mar = m; }
// força do motor no chão (m/s²) com o pé em th
function motor(v, f, th, vm, dt) {
  const S = v.S, J = v.J, q = Math.max(0, f / vm), ar = Math.max(0, 1 - q * q * .92 - .08 * q); if (!J.marchas) { const m = marcha(v, f); if (m > (v.mar ?? m)) v.corte = J.cambio; v.mar = m; return S.acc * MARCHA[m] * th * ar; }
  const m = v.mar || 0, e = giro(v, f, m); let F = S.acc * 1.22 * Math.sqrt(J.marchas[m] / J.marchas[0]) * curva(J.torque, Math.max(e, m ? 0 : .22)) * th * ar; if (J.turbo) F *= 1 - J.turbo.ganho * (1 - (v.sopro || 0)); return F;
}
// ponteiro do giro, de 0 a 1, para o som e o painel. Sem marchas na ficha é a conta antiga, que o som do Fusca usa
export function contaGiro(v) { const V = Math.abs(v.vf), q = V / v.S.v; return v.J.marchas && !v.moto ? clamp(.12 + .86 * Math.max(giro(v, V, v.mar || 0), v.th > 0 ? .16 : 0) + (v.th > 0 ? .02 : 0)) : clamp(.12 + ((q * 4.2) % 1) * .62 + q * .3 + (v.th > 0 ? .08 : 0)); }
const eixos = v => { const wb = v.S.wb || 2.4, a = v.J.peso ? wb * (1 - v.J.peso) : v.S.zf ?? wb / 2; return [a, wb - a, wb]; };

// até onde vale virar a roda nesta velocidade: passar disso só arrasta o pneu da frente
export function maxVolante(v, vf, mu = 1) { const wb = v.S.wb || 2.4; return Math.min(.62, Math.atan(wb * g0 * mu / Math.max(4, vf * vf)) + .15); }

// ---------- carro ----------
export function rodar(v, dt, o) { // o: { mu, muT, off, morto, dh, dl } — aderência na frente e atrás, inclinação do chão para a frente e para o lado
  const [a, b, wb] = eixos(v), k2 = inercia(v), S = v.S, J = v.J, s = Math.sin(v.yaw), c = Math.cos(v.yaw); let f = v.vx * s + v.vz * c, l = v.vx * c - v.vz * s, w = v.yr; const f0 = f, l0 = l;
  const tonto = v.tonto > 0, so = !v.drv && !v.ai, th = o.morto || tonto ? 0 : v.th, mao = v.hb || so, vm = S.v * (o.off ? S.terra || .62 : 1) * (1 - v.dmg * .25) * (v.boost || 1);
  const desvio = Math.abs(f) > 2 && f > 0 ? Math.atan2(l, f) : 0, aj = v.drv ? clamp(Math.abs(desvio) * 4 - .25) : 0; // de lado, a roda da frente procura o rumo sozinha
  const lim = maxVolante(v, f, o.mu) + Math.abs(desvio) * .9; const st = clamp(v.steer + desvio * .62 * aj, -Math.min(.7, lim), Math.min(.7, lim)), cs = Math.cos(st), sn = Math.sin(st);
  if (J.marchas) cambio(v, f, th, dt); if (J.turbo) v.sopro = damp(v.sopro || 0, th > 0 && giro(v, f, v.mar || 0) > .22 ? th : 0, th > 0 ? 2.3 / J.turbo.atraso : 5, dt);
  // peso vai para trás na arrancada e para a frente na freada
  const tr = clamp((v.axs || 0) * J.cg / wb, -2.6, 2.2), Nf = g0 * b / wb - tr, Nt = g0 * a / wb + tr;
  let ff = 0, ft = 0; // força para a frente em cada eixo
  if (th > 0 && f > -.5) { ft = motor(v, f, th, vm, dt); ft *= (v.boost || 1) * (1 + J.morro * clamp(o.dh * 4)) * (o.off ? Math.min(1, .8 * J.piso * J.piso) : 1) * (v.corte > 0 ? .1 : 1); }
  else if (th < 0 && f < .6) { ft = -S.acc * 1.1 * Math.max(0, 1 + f / 9) * -th; v.mar = 0; }
  else if (th) { const q = Math.abs(th) * (v.big ? .72 : 1), d = -Math.sign(f); ff = d * q * o.mu * Nf * .98 * Math.min(1, J.freio); ft = d * q * o.muT * Nt * Math.min(.97, .8 * J.freio); }
  else ft = -Math.sign(f) * Math.min(Math.abs(f) / dt, .55 + Math.abs(f) * .035 + (o.off ? 1.4 : 0)); v.corte = Math.max(0, (v.corte || 0) - dt);
  if ((J.quatro || S.dianteira) && (th > 0 && f > -.5 || th < 0 && f < .6)) { ff = ft * (J.quatro || 1); ft -= ff; } // 4x4 divide; dianteira puxa só pela frente
  const chega = q => clamp(q, -Math.abs(f) / dt, Math.abs(f) / dt); if (th && !(th > 0 && f > -.5) && !(th < 0 && f < .6)) { const t = ff + ft, u = chega(t); if (t) { ff *= u / t; ft *= u / t; } }
  const solta = tonto ? .5 : 1; let mf = o.mu * J.frente * solta * Nf, mt = o.muT * J.tras * (1 - J.alta * clamp((f - 22) / 16)) * solta * Nt; ff = clamp(ff, -mf, mf);
  if (!mao) ft = clamp(ft, -mt, mt);
  // frente
  { const ul = f * cs + (l + a * w) * sn, ua = -f * sn + (l + a * w) * cs; let F = -pneu(Math.atan2(ua, Math.abs(ul) + .4)) * mf * Math.sqrt(Math.max(.12, 1 - (ff / mf) ** 2 * .85)); const kill = Math.abs(ua) / dt / (1 + a * a / k2); F = clamp(F, -kill, kill); const Fl = F * cs + ff * sn, Ff = -F * sn + ff * cs; f += Ff * dt; l += Fl * dt; w += Fl * a / k2 * dt; }
  // trás: travada pelo freio de mão, escorrega para onde o carro já ia
  { const ua = l - b * w; let F, X = ft;
    if (mao) { const V = Math.hypot(f, ua) || 1, reto = 1 - clamp(Math.abs(desvio) * 5 + Math.abs(v.steer) * 4), q = mt * (v.drv ? .68 + .4 * reto : .72), kf = Math.abs(f) / dt, kl = Math.abs(ua) / dt / (1 + b * b / k2); X = clamp(-f / V * q * (v.drv ? .8 + .2 * reto : 1), -kf, kf); F = clamp(-ua / V * q * 1.05, -kl, kl); if (th > 0 && v.drv) X += ft * .5; }
    else { F = -pneu(Math.atan2(ua, Math.abs(f) + .4)) * mt * Math.sqrt(Math.max(.2, 1 - (X / mt) ** 2 * .7)); if (th > 0 && Math.abs(desvio) > .16) F *= v.drv ? J.solta : 1; const kill = Math.abs(ua) / dt / (1 + b * b / k2); F = clamp(F, -kill, kill); }
    f += X * dt; l += F * dt; w -= F * b / k2 * dt; }
  f -= o.dh * g0 * dt; l -= o.dl * g0 * dt; if (o.off) f -= f * .13 / J.piso * dt;
  // não deixa rodar feito pião: de lado demais, puxa de volta (menos com o freio de mão puxado)
  if (v.drv && f > 0 && Math.abs(desvio) > .75 && !v.hb) w += (desvio - Math.sign(desvio) * .75) * 7 * dt; w -= w * (tonto ? .5 : .9) * dt;
  // parado é parado: sem isso o carro desce a rua sozinho
  if ((mao || !th && Math.abs(o.dh) < .035) && Math.hypot(f, l) < .35 && Math.abs(w) < .3) { f = l = w = 0; }
  v.af = (f - f0) / dt + o.dh * g0; v.al = (l - l0) / dt + o.dl * g0; v.axs = damp(v.axs || 0, clamp(v.af, -11, 9), 14, dt); v.vf = f; v.vl = l; v.yr = w; v.vx = s * f + c * l; v.vz = c * f - s * l;
  const ar = Math.abs(l - b * w); v.skid = 0; if (ar > 1.5) v.skid = clamp((ar - 1.2) / 4.5); if (mao && Math.hypot(f, l) > 3) v.skid = Math.max(v.skid, .55); if (th < -.8 && f > 8) v.skid = Math.max(v.skid, .4);
}

// ---------- moto e bicicleta ----------
// primeiro deita, depois vira: o giro sai da inclinação, como numa moto de verdade
export function pilotar(v, dt, o) {
<<<<<<< HEAD
  const S = v.S, wb = S.wb || 1.3, s = Math.sin(v.yaw), c = Math.cos(v.yaw); let f = v.vx * s + v.vz * c, l = v.vx * c - v.vz * s; const f0 = f, l0 = l; const so = !v.drv && !v.ai, th = o.morto ? 0 : v.th, mao = v.hb || so, vm = S.v * (o.off ? S.terra || .62 : 1) * (1 - v.dmg * .25) * (v.boost || 1);
  if (th > 0 && f > -.5) { const m = marcha(v, f); if (m > (v.mar ?? m) && !v.bici) v.corte = .13; v.mar = m; const q = Math.max(0, f / vm); f += S.acc * (v.boost || 1) * (v.bici ? 1 : .8 + MARCHA[m] * .25) * th * Math.max(0, 1 - q * q * .92 - .08 * q) * (o.off ? .8 : 1) * (v.corte > 0 ? .15 : 1) * dt; }
  else if (th < 0 && f < .5) f = Math.max(-2.2, f - 2.5 * dt); else if (th < 0) f -= Math.min(f, (v.bici ? 6 : 9.6 * v.J.freio) * o.mu * -th * dt); else f -= Math.sign(f) * Math.min(Math.abs(f), (.5 + Math.abs(f) * .03 + (o.off ? 1.3 : 0)) * dt); v.corte = Math.max(0, (v.corte || 0) - dt);
  if (mao) f -= Math.sign(f) * Math.min(Math.abs(f), 4.6 * o.mu * dt); if (o.off) f -= f * .12 * dt;
  const V = Math.abs(f), gm = Math.tan(v.bici ? .5 : .72) * Math.min(1, o.mu), lim = g0 * gm / Math.max(3, V), yt = clamp(f * Math.tan(v.steer) / wb, -lim, lim), alvo = Math.atan(yt * f / g0), p = clamp((V - 2) / 4);
  v.incv = (v.incv || 0) + ((alvo - (v.inc || 0)) * 62 * v.J.volante - (v.incv || 0) * 12.5 * Math.sqrt(v.J.volante)) * dt; v.inc = clamp((v.inc || 0) + v.incv * dt, -1, 1); const yi = g0 * Math.tan(clamp(v.inc, -.95, .95)) / Math.max(3, V) * Math.sign(f || 1);
=======
  const S = v.S, lv = leve(v), wb = S.wb || 1.3, s = Math.sin(v.yaw), c = Math.cos(v.yaw); let f = v.vx * s + v.vz * c, l = v.vx * c - v.vz * s; const f0 = f, l0 = l; const so = !v.drv && !v.ai, th = o.morto ? 0 : v.th, mao = v.hb || so, vm = S.v * (o.off ? S.terra || .62 : 1) * (1 - v.dmg * .25) * (v.boost || 1);
  if (S.pedala && th > 0 && f > -.5) f += impulso(v, f, th, vm) * (v.boost || 1) * (o.off ? .8 : 1) * dt;
  else if (th > 0 && f > -.5) { const m = marcha(v, f); if (m > (v.mar ?? m) && !v.bici) v.corte = .13; v.mar = m; const q = Math.max(0, f / vm); f += S.acc * (v.boost || 1) * (v.bici ? 1 : .8 + MARCHA[m] * .25) * th * Math.max(0, 1 - q * q * .92 - .08 * q) * (o.off ? .8 : 1) * (v.corte > 0 ? .15 : 1) * dt; }
  else if (th < 0 && f < .5) f = Math.max(-2.2, f - 2.5 * dt); else if (th < 0) f -= Math.min(f, (lv ? 6 : 9.6) * o.mu * -th * dt); else f -= Math.sign(f) * Math.min(Math.abs(f), (.5 + Math.abs(f) * .03 + (o.off ? 1.3 : 0)) * dt); v.corte = Math.max(0, (v.corte || 0) - dt);
  if (mao) f -= Math.sign(f) * Math.min(Math.abs(f), 4.6 * o.mu * dt); if (o.off) f -= f * .12 * dt;
  const V = Math.abs(f), gm = Math.tan(lv ? .5 : .72) * Math.min(1, o.mu), lim = g0 * gm / Math.max(3, V), yt = clamp(f * Math.tan(v.steer) / wb, -lim, lim), alvo = Math.atan(yt * f / g0), p = clamp((V - 2) / 4);
  v.incv = (v.incv || 0) + ((alvo - (v.inc || 0)) * 62 - (v.incv || 0) * 12.5) * dt; v.inc = clamp((v.inc || 0) + v.incv * dt, -1, 1); const yi = g0 * Math.tan(clamp(v.inc, -.95, .95)) / Math.max(3, V) * Math.sign(f || 1);
>>>>>>> origin/main
  let w = yt * (1 - p) + yi * p; if (v.hb && V > 4) w += clamp(v.steer * 6, -1, 1) * 1.1 * clamp(V / 14); v.yr = damp(v.yr, w, 16, dt);
  const seg = o.mu * (v.hb ? 3.6 : 13) * dt; l -= clamp(l, -seg, seg); f -= o.dh * g0 * dt; if ((mao || !th && Math.abs(o.dh) < .035) && Math.hypot(f, l) < .3) f = l = v.yr = 0;
  v.af = (f - f0) / dt + o.dh * g0; v.al = v.yr * f; v.vf = f; v.vl = l; v.vx = s * f + c * l; v.vz = c * f - s * l; v.skid = Math.abs(l) > 1.4 ? clamp((Math.abs(l) - 1) / 4) : 0; if (v.hb && V > 4) v.skid = Math.max(v.skid, .5); if (th < -.8 && f > 8) v.skid = Math.max(v.skid, .35);
}
// tombada: raspa no chão até parar
export function arrastar(v, dt, mu) { const V = Math.hypot(v.vx, v.vz), k = V ? Math.max(0, 1 - g0 * .5 * mu * dt / V) : 0, s = Math.sin(v.yaw), c = Math.cos(v.yaw); v.vx *= k; v.vz *= k; v.yr *= 1 - 1.4 * dt; if (V < .3) { v.vx = v.vz = v.yr = 0; } v.vf = v.vx * s + v.vz * c; v.vl = v.vx * c - v.vz * s; v.af = v.al = 0; v.inc = v.incv = 0; v.skid = V > 2 ? .4 : 0; }

// ---------- batida ----------
// ponto (px,pz) dentro do retângulo do veículo: quanto falta para sair e por qual face. Devolve [nx, nz, fundo], com n empurrando o veículo
function face(v, px, pz, s, c) { const x = px - v.x, z = pz - v.z, u = x * s + z * c, l = x * c - z * s, a = v.hz - Math.abs(u), b = v.hx - Math.abs(l); if (a <= 0 || b <= 0) return null; if (a < b) { const q = -Math.sign(u) || 1; return [s * q, c * q, a]; } const q = -Math.sign(l) || 1; return [c * q, -s * q, b]; }
const CANTOS = [[1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
export function toque(v, o, s = Math.sin(v.yaw), c = Math.cos(v.yaw)) { // veículo contra um sólido: [nx, nz, fundo, x, z] ou null
  if (o.r) { // poste, tronco
    const x = o.x - v.x, z = o.z - v.z, u = x * s + z * c, l = x * c - z * s, cu = clamp(u, -v.hz, v.hz), cl = clamp(l, -v.hx, v.hx), du = u - cu, dl = l - cl, D = Math.hypot(du, dl); if (D > o.r) return null;
    if (D < 1e-4) { const q = face(v, o.x, o.z, s, c); return q && [q[0], q[1], q[2] + o.r, o.x, o.z]; } const nu = -du / D, nl = -dl / D; return [s * nu + c * nl, c * nu - s * nl, o.r - D, v.x + s * cu + c * cl, v.z + c * cu - s * cl]; }
  if (o.poly) { let best = null, n = 0, X = 0, Z = 0; const P = o.poly; // casa com qualquer planta
    for (const [i, j] of CANTOS) { const x = v.x + s * v.hz * i + c * v.hx * j, z = v.z + c * v.hz * i - s * v.hx * j; if (!inside(o, x, z)) continue; let bd = 1e9, ax = 0, az = 0; for (let k = 0, q = P.length - 1; k < P.length; q = k++) { const ex = P[k][0] - P[q][0], ez = P[k][1] - P[q][1], t = clamp(((x - P[q][0]) * ex + (z - P[q][1]) * ez) / (ex * ex + ez * ez || 1)), px = P[q][0] + ex * t - x, pz = P[q][1] + ez * t - z, D = Math.hypot(px, pz); if (D < bd) { bd = D; ax = px; az = pz; } } bd = bd || 1e-3; n++; X += x; Z += z; if (!best || bd > best[2]) best = [ax / bd, az / bd, bd]; }
    for (const p of P) { const q = face(v, p[0], p[1], s, c); if (!q) continue; n++; X += p[0]; Z += p[1]; if (!best || q[2] > best[2]) best = q; } return best && [best[0], best[1], best[2], X / n, Z / n]; }
  return caixas(v.x, v.z, s, c, v.hx, v.hz, o.x, o.z, o.s, o.c, o.hz, o.hx, -1); // eixo comprido do sólido = (c, s)
}
// dois retângulos (eixos separadores). A: frente (s,c). B: com lado = -1, o eixo de meia-medida bf é (bc, bs); com 1, é (bs, bc) como nos veículos
export function caixas(ax, az, as, ac, ahx, ahz, bx, bz, bs, bc, bhx, bhz, lado = 1) {
  const x = ax - bx, z = az - bz, bfx = lado > 0 ? bs : bc, bfz = lado > 0 ? bc : bs, blx = lado > 0 ? bc : -bs, blz = lado > 0 ? -bs : bc; let p = 1e9, nx = 0, nz = 0;
  for (const [u, w] of [[as, ac], [ac, -as], [bfx, bfz], [blx, blz]]) { const d = x * u + z * w, q = ahz * Math.abs(as * u + ac * w) + ahx * Math.abs(ac * u - as * w) + bhz * Math.abs(bfx * u + bfz * w) + bhx * Math.abs(blx * u + blz * w) - Math.abs(d); if (q <= 0) return null; if (q < p - 1e-4) { p = q; const g = d < 0 ? -1 : 1; nx = u * g; nz = w * g; } }
  let n = 0, X = 0, Z = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) { // ponto de contato: média das quinas de um dentro do outro
    let px = ax + as * ahz * i + ac * ahx * j, pz = az + ac * ahz * i - as * ahx * j, u = px - bx, w = pz - bz; if (Math.abs(u * bfx + w * bfz) <= bhz + .02 && Math.abs(u * blx + w * blz) <= bhx + .02) { X += px; Z += pz; n++; }
    px = bx + bfx * bhz * i + blx * bhx * j; pz = bz + bfz * bhz * i + blz * bhx * j; u = px - ax; w = pz - az; if (Math.abs(u * as + w * ac) <= ahz + .02 && Math.abs(u * ac - w * as) <= ahx + .02) { X += px; Z += pz; n++; } }
  if (!n) { X = ax - nx * Math.min(ahx, ahz); Z = az - nz * Math.min(ahx, ahz); n = 1; } return [nx, nz, p, X / n, Z / n];
}
const volta = (v, rx, rz, nx, nz) => rz * nx - rx * nz; // braço de alavanca do giro
// velocidade de aproximação no ponto; positiva = batendo
export function impacto(v, t) { const rx = t[3] - v.x, rz = t[4] - v.z; return -((v.vx + v.yr * rz) * t[0] + (v.vz - v.yr * rx) * t[1]); }
export function rebate(v, t) { // contra coisa que não se mexe
  const [nx, nz, p, X, Z] = t; v.x += nx * p; v.z += nz * p; const vn = impacto(v, t); if (vn <= 0) return 0; const k2 = inercia(v), rx = X - v.x, rz = Z - v.z, k = volta(v, rx, rz, nx, nz), e = vn > 1.5 ? .16 : 0, J = (1 + e) * vn / (1 + k * k / k2); v.vx += nx * J; v.vz += nz * J; v.yr += k * J / k2;
  const tx = -nz, tz = nx, vt = (v.vx + v.yr * rz) * tx + (v.vz - v.yr * rx) * tz, q = volta(v, rx, rz, tx, tz), F = clamp(-vt / (1 + q * q / k2), -.22 * J, .22 * J); v.vx += tx * F; v.vz += tz * F; v.yr = clamp(v.yr + q * F / k2, -6, 6); return vn;
}
export function trombada(a, b, t, ma = a.mass, mb = b.mass) { // entre dois veículos; t empurra a para longe de b. Devolve [velocidade, impulso, nx, nz de atrito somado]
  const [nx, nz, , X, Z] = t, ka = inercia(a), kb = inercia(b), rax = X - a.x, raz = Z - a.z, rbx = X - b.x, rbz = Z - b.z, vx = a.vx + a.yr * raz - b.vx - b.yr * rbz, vz = a.vz - a.yr * rax - b.vz + b.yr * rbx, vn = -(vx * nx + vz * nz); if (vn <= 0) return null;
  const qa = volta(a, rax, raz, nx, nz), qb = volta(b, rbx, rbz, nx, nz), e = vn > 2 ? .22 : 0, J = (1 + e) * vn / ((1 + qa * qa / ka) / ma + (1 + qb * qb / kb) / mb), tx = -nz, tz = nx, vt = vx * tx + vz * tz, wa = volta(a, rax, raz, tx, tz), wb = volta(b, rbx, rbz, tx, tz), F = clamp(-vt / ((1 + wa * wa / ka) / ma + (1 + wb * wb / kb) / mb), -.3 * J, .3 * J); return [vn, nx * J + tx * F, nz * J + tz * F, X, Z];
}
export function empurra(v, jx, jz, X, Z, m = v.mass) { const k2 = inercia(v), rx = X - v.x, rz = Z - v.z; v.vx += jx / m; v.vz += jz / m; v.yr = clamp(v.yr + (rz * jx - rx * jz) / k2 / m, -5, 5); }
// sólidos em volta do veículo, sem repetir
const CEL = 16, LISTA = []; let volt = 0;
export function vizinhos(v, folga = .5) { LISTA.length = 0; volt++; const R = Math.hypot(v.hx, v.hz) + folga, y0 = v.y + .3, y1 = v.y + v.h; for (let i = Math.floor((v.x - R) / CEL); i <= Math.floor((v.x + R) / CEL); i++) for (let j = Math.floor((v.z - R) / CEL); j <= Math.floor((v.z + R) / CEL); j++) { const l = W.grid.get((i + 4096) * 8192 + j + 4096); if (l) for (const o of l) { if (o.vz_ === volt || o.off || o.top < y0 || o.base > y1) continue; o.vz_ = volt; const dx = v.x - o.x, dz = v.z - o.z, q = R + o.R; if (dx * dx + dz * dz < q * q) LISTA.push(o); } } return LISTA; }
export const noChao = (v, sf = surf(v.x, v.z)) => v.y > H(v.x, v.z) + .5 ? 1 : sf; // em cima da ponte é asfalto
