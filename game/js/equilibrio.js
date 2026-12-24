// Equilíbrio de moto e bicicleta: do dedo de quem joga até a inclinação, com peso no meio.
// O caminho é um só: pedido de curva (v.guia, de -1 a 1) → força lateral que cabe na velocidade → inclinação (v.inc) → giro (v.yr) → guidão (v.steer).
// Quem joga pede com v.guia; quem é do trânsito pede com v.pede, em ângulo de roda (nav.js). v.steer é só o resultado: o que o guidão mostra.
// Esquerda é positivo em tudo: v.inc = .5 é a moto 29 graus deitada para a esquerda.
import { clamp, damp, lerp } from './core.js'; import { leve } from './pedalada.js';
const { abs, atan, exp, min, max, sin, sign, tan } = Math, g0 = 9.8;
const CORPO = .84; // quem pilota joga o próprio peso para dentro, então a moto deita um pouco menos do que a força da curva pediria
// força lateral de uma curva com a direção toda, em g, por velocidade (m/s). Devagar a moto quase não deita; é isto que impede o tombo de 40 graus a 15 km/h
const MOTO = [[0, .28], [3, .36], [5.5, .54], [10, .66], [20, .74]], BICI = [[0, .20], [3, .28], [6, .40], [9, .44]];
const forca = (T, V) => { let i = 0; while (i < T.length - 2 && V > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]]; return lerp(a[1], b[1], clamp((V - a[0]) / (b[0] - a[0]))); };
const RODA = .6; // até onde o guidão vira, em radianos

// mola sem balanço (criticamente amortecida), exata para qualquer dt: leva o[p] até alvo com a velocidade guardada em o[q]
export function segue(o, p, q, alvo, w, dt) { const d = (o[p] || 0) - alvo, v = o[q] || 0, k = (v + w * d) * dt, e = exp(-w * dt); o[q] = (v - w * k) * e; o[p] = alvo + (d + k) * e; }

// o dedo: tecla é tudo ou nada, então o pedido sobe em rampa e um toque curto vira uma correção pequena. Direcional do celular e do controle passam pela mesma rampa, já proporcionais
export function guia(v, mx, dt) { const V = abs(v.vf), c = v.guia || 0, t = -mx, r = dt / lerp(.16, .30, clamp(V / 28)) * Math.sqrt(v.J.volante) * (c * t < 0 || abs(t) < abs(c) ? 1.5 : 1); v.guia = c + clamp(t - c, -r, r); }

// o trânsito: a curva que leva até o alvo, que está a radianos para o lado e D metros à frente. O entre-eixos curto faz a moto responder o dobro de um carro; com a conta do carro ela passava do ponto e ficava serpenteando
export function mira(v, a, D, dt) { v.pede = damp(v.pede || 0, clamp(atan(2.7 * (v.S.wb || 1.3) * sin(clamp(a, -1.57, 1.57)) / max(D, 3)), -RODA, RODA), 6, dt); }

// giro máximo (rad/s) a V m/s: devagar quem manda é a roda, depois a força que o pneu e quem pilota aceitam
function giroMax(v, V, mu, puxa) { const m = mu < 1.08 ? mu : 1.08 + (mu - 1.08) * .25; return min(V * tan(RODA) / (v.S.wb || 1.3), g0 * forca(leve(v) ? BICI : MOTO, V) * m * puxa / max(V, .5)); }

// um passo: devolve o giro que a moto faz agora. puxa: 1 com as duas rodas no chão, menos empinada
export function equilibra(v, dt, f, mu, puxa) {
  const V = abs(f), freia = v.th < 0 && f > 3 ? .88 : 1, lim = giroMax(v, V, mu, puxa) * freia, c = v.drv ? v.guia || 0 : 0;
  const yt = v.drv ? c * (.75 + .25 * abs(c)) * lim * sign(f || 1) : v.ai ? clamp(f * tan(clamp(v.pede || 0, -RODA, RODA)) / (v.S.wb || 1.3), -lim, lim) : 0;
  // deita: rápida o bastante para obedecer, pesada o bastante para não chicotear. Correndo, as rodas girando seguram a moto
  const i0 = v.inc || 0; segue(v, 'inc', 'incv', atan(CORPO * yt * f / g0), lerp(10.5, 8, clamp((V - 6) / 24)) * Math.sqrt(v.J.volante), dt); const W = lerp(1.5, 2.1, clamp(V / 12)); if (abs(v.incv) > W) { v.incv = sign(v.incv) * W; v.inc = i0 + v.incv * dt; }
  v.inc = clamp(v.inc, -.9, .9); const p = clamp((V - 2) / 4), yi = g0 * tan(v.inc) / CORPO / max(3, V) * sign(f || 1); // primeiro deita, depois vira; bem devagar, vira no guidão
  // guidão: o ângulo que a curva pede, mais o contraesterço de quem está deitando ou levantando a moto
  const st = lerp(c * .55, atan((v.S.wb || 1.3) * v.yr / max(V, 1.2)) * sign(f || 1), v.drv ? clamp((V - .4) / 1.6) : 1) - v.incv * .045 * clamp((V - 3) / 7) + bambo(v, V, dt); v.steer = damp(v.steer, clamp(st, -RODA, RODA), 16, dt);
  return lerp(yt, yi, p);
}
// quase parando, o guidão trabalha sozinho para a moto não cair; quem aparece é a roda, não o corpo
function bambo(v, V, dt) { if (!(v.drv || v.ai) || V < .3 || V > 3) return 0; v.bt = (v.bt || 0) + dt; return sin(v.bt * 5.3) * .045 * clamp((V - .3) / .5) * clamp((3 - V) / 1.4); }
// sem chão embaixo a moto vai se endireitando
export function noAr(v, dt) { segue(v, 'inc', 'incv', 0, 1.6, dt); }
// parada, encosta no pé esquerdo (ou no pezinho, sem ninguém), e vai e volta com calma. v.encosta é o ângulo agora, v.enc0 onde ele quer chegar
export function encosta(v, dt) { v.enc0 = clamp(1 - v.speed / 1.2) * (v.drv || v.rider ? v.m.pose?.parado ?? .07 : .12 * (1 - (v.sobe || 0))); return v.encosta = v.encosta === undefined ? v.enc0 : dt ? damp(v.encosta, v.enc0, 5, dt) : v.encosta; }
export const assentou = v => abs(v.encosta - v.enc0) < .004;
// a suspensão trabalha e as rodas ficam no chão: o corpo da moto desce, sobe e mergulha, e cada roda desconta o que o corpo andou em cima dela
export function molas(v, b, w) { const k = 1 - clamp((v.emp || 0) / .15), bh = (v.bh || 0) * k, zf = v.S.zf ?? w[0].position.z; b.position.y += bh; for (let i = 0; i < 2; i++) w[i].position.y = w[i].y0 - bh - (i ? w[1].position.z : zf) * v.bp * k; }
// moto de outro jogador: a inclinação sai da curva que ela está fazendo, com a mesma mola
export function deLonge(v, dt) { segue(v, 'inc', 'incv', v.tomb ? 0 : atan(CORPO * clamp(v.yr * v.vf / g0, -.9, .9)), 18, dt); }
