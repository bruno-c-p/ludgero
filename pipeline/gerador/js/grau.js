// Dar grau: empinar qualquer veículo de duas rodas. A moto gira em volta do eixo de trás; o jogador segura o grau e equilibra no acelerador e no freio.
// v.emp é o ângulo da frente fora do chão (rad), v.empv a velocidade dele, v.grau se quem pilota está puxando. Ficha em S.grau:
//   eq: ponto de equilíbrio. raspa: ângulo em que a rabeta toca o chão (medido no modelo), em cauda [y, z]
//   sobe: força da puxada. cai: quanto o peso puxa, para a frente antes do equilíbrio e para trás depois. segura: o quanto ela é mansa. min: velocidade mínima (m/s)
import { U, clamp, lerp } from './core.js'; import { surf } from './world.js'; import { leve } from './pedalada.js'; import { fx } from './fx.js'; import { sfx } from './audio.js';
const { sin, cos, abs } = Math;
const MOTO = { eq: .80, raspa: 1.10, cauda: [.35, -.98], sobe: 8, cai: 5, segura: 3.2, min: 1.5 }, BICI = { eq: .70, raspa: .96, cauda: [.26, -.88], sobe: 7.2, cai: 4.6, segura: 3.4, min: 1 };
export const fichaGrau = v => v.fg_ ||= { ...(leve(v) ? BICI : MOTO), ...v.S.grau };
export const alto = v => clamp((v.emp || 0) / .5); // 0 com as duas rodas no chão, 1 com a frente bem no alto

// um passo da física, com a roda de trás no chão. o: o mesmo de pilotar
export function grau(v, dt, o) {
  const g = fichaGrau(v), f = v.vf, quer = v.grau && v.drv && !o.morto, freia = v.hb || v.th < 0; let t = v.emp, w = v.empv; v.raspa = 0;
  if (!t) { if (!(quer && v.th > .2 && !v.hb && f > g.min && abs(v.inc) < .35)) return; w = .4; v.empd = 0; v.dois = G_.garupa?.(v) ? 1 : 0; }
  // com garupa o peso vai para trás: o equilíbrio chega antes e a moto fica mais arisca
  const d = v.dois, eq = g.eq - d * .12 - o.dh, passa = t - eq, forca = quer && v.th > 0 ? g.sobe * v.th * lerp(1, .35, clamp(t / eq)) * (1 - .3 * clamp(f / v.S.v) ** 4) * Math.min(1, o.mu + .25) : 0;
  w += (forca + g.cai * (1 + d * .3) * sin(passa) - (quer ? 0 : 5) - (freia ? 7 * lerp(1, .7, clamp(t / eq)) : 0) - (f < .7 ? 5 : 0) - g.segura * (1 - d * .2) * w) * dt;
  if (t > g.raspa) { w -= (36 * (t - g.raspa) + 4 * w) * dt; if (abs(f) > .5) { v.raspa = clamp(abs(f) / 7, .25, 1); const k = Math.max(0, 1 - 2.2 * dt / abs(f)); v.vx *= k; v.vz *= k; v.vf *= k; } }
  t += w * dt; v.empd += abs(f) * dt;
  if (t > g.raspa + .11 || t > g.raspa && w > 1.6) { if (v.god) { t = g.raspa; w = 0; } else { v.emp = t; v.empv = w; v.cai(v.vx * .6, v.vz * .6); return; } }
  if (t <= 0) { t = 0; pousa(v, -w); w = 0; } v.emp = t; v.empv = w;
}
// sem chão embaixo ou já tombada: ninguém segura
export function solta(v, dt) { v.raspa = 0; if (!v.emp) return; v.emp *= Math.exp(-dt * (v.tomb ? 5 : .5)); if (v.emp < .02) v.emp = 0; v.empv = 0; }
// a roda da frente volta ao chão
function pousa(v, w) {
  const q = clamp(w / 2.2); v.bpv += q * .5; if (!v.near || q < .15) return; const s = sin(v.yaw), c = cos(v.yaw), z = v.S.zf ?? v.S.wb / 2, X = v.x + s * z, Z = v.z + c * z, sf = surf(X, Z);
  sfx.baque(X, v.y + .1, Z, .25 + q * .45); if (abs(v.vf) > 3) sf === 1 || sf === 2 ? fx.pneu(X, v.y, Z, v.vx, v.vz, .3 + q * .4) : fx.dust(X, v.y + .1, Z, 3); if (v === G_.P?.car) { G_.shake = Math.max(G_.shake || 0, q * .1); G_.pousou?.(v.empd); }
}
// a roda da frente no ar segue girando com o que tinha e perde aos poucos
export function giraFrente(v, dt) { v.vgf = v.emp > .04 ? (v.vgf ?? v.vf) * (1 - .22 * dt) : v.vf; v.spin += v.vgf * dt; }
// põe o corpo do veículo empinado: gira em volta do eixo de trás, já deitado na curva
export function empina(v, b) { const t = v.emp || 0; if (!t) { b.position.set(0, 0, 0); return; } const [y, z] = ponto(v, 0, 0), l = b.rotation.z; b.rotation.x -= t; b.position.set(-sin(l) * y, cos(l) * y, z); }
// onde fica um ponto [y, z] do veículo depois de empinado
export function ponto(v, y, z) { const t = v.emp || 0, r = v.m.wheels[1], Y = y - r.r, Z = z - r.position.z, s = sin(t), c = cos(t); return [r.r + Y * c + Z * s, r.position.z + Z * c - Y * s]; }
// faísca (ou poeira) da rabeta raspando. Vale também para o veículo de outro jogador
export function faisca(v, dt) {
  if (!v.raspa || !v.near) return; const [y, z] = ponto(v, ...fichaGrau(v).cauda), X = v.x + sin(v.yaw) * z, Z = v.z + cos(v.yaw) * z, sf = surf(X, Z), duro = sf === 1 || sf === 2 || sf === 4, n = dt * (duro ? 150 : 40) * v.raspa * (duro ? 1 - U.uWet.value * .7 : 1), k = Math.floor(n + Math.random());
  if (k) duro ? fx.fagulha(X, v.y + Math.max(.02, y), Z, v.vx, v.vz, k) : fx.dust(X, v.y + .08, Z, 1);
}
// rede: o ângulo viaja nos bits de cima das marcas do veículo, então a sala não precisa saber dele
export const marcaGrau = v => Math.round(clamp(v.emp || 0, 0, 1.6) * 100) << 5;
export function grauDeLonge(v, marcas, dt) { const alvo = (marcas >> 5) / 100, a = v.emp || 0; v.emp = a + (alvo - a) * (1 - Math.exp(-dt * 13)); if (v.emp < .01 && !alvo) { if (v.emp) pousa(v, 1); v.emp = 0; } v.raspa = v.emp > fichaGrau(v).raspa - .02 && abs(v.vf) > .5 ? clamp(abs(v.vf) / 7, .25, 1) : 0; }
let G_ = {}; export const ligaGrau = g => G_ = g; // veh.js entrega o estado do jogo; importar de lá daria volta
