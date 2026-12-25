// Bicicleta motorizada (ficha com pedala): sai no pedal, o motor pega no embalo e morre quando o piloto desce.
// Só mexe em v.pegou (motor ligado), v.tosse (segundos de fumaça grossa depois de pegar) e v.ped (ângulo do pé de vela). O giro vale 0 só com o motor desligado: é assim que as outras telas ficam sabendo.
import { fx } from './fx.js';
const { sin, cos, PI, exp, abs, ceil } = Math, LENTA = .12;
export const leve = v => v.bici || !!v.S?.pedala; // freio, inclinação e tombo de bicicleta
export const semMotor = v => v.bici || !!v.S?.pedala && !v.pegou;
const liga = v => { if (!v.pegou) { v.pegou = 1; v.tosse = 1.1; } };
// força para a frente (m/s²) com o acelerador em th e a velocidade f
export function impulso(v, f, th, vm) {
  const D = v.S?.pedala, p = f / D.v, pe = D.forca * Math.max(0, 1 - p * p); if (!v.pegou) { if (f > D.pega) liga(v); return pe * th; }
  const q = Math.max(0, f / vm); return (v.S.acc * Math.min(1, .55 + f * .16) * Math.max(0, 1 - q * q * .92 - .08 * q) + (f < D.ajuda ? pe * .5 : 0)) * th;
}
// a cada passo do veículo de quem dirige nesta tela
export function motor(v, dt) { if (v.dmg >= 1 || v.tomb || !v.drv && !v.ai && !v.rider) v.pegou = 0; else if (v.ai || v.rider) v.pegou = 1; v.tosse = Math.max(0, (v.tosse || 0) - dt); }
// uma marcha só: o giro sobe junto com a velocidade; parado, a embreagem solta e fica na lenta
export const giro = v => v.pegou ? LENTA + Math.min(1, abs(v.vf) / v.S.v) * .80 + (v.th > 0 ? .06 : 0) : 0;
// veículo conduzido em outra tela
export function deLonge(v, dt) { if (v.rpm > .06) liga(v); else if (v.rpm < .03) v.pegou = 0; v.tosse = Math.max(0, (v.tosse || 0) - dt); }
export function fumaca(v, dt) {
  if (!v.pegou || !v.near || Math.random() > dt * (v.tosse > 0 ? 34 : v.th > 0 ? 11 : 6)) return; const [x, y, z] = v.S?.pedala.cano, s = sin(v.yaw), c = cos(v.yaw), r = () => Math.random() - .5, g = v.tosse > 0;
  fx.add(v.x + c * x + s * z, v.y + y, v.z - s * x + c * z, v.vx * .35 + r() * .3, .18 + Math.random() * .25, v.vz * .35 + r() * .3, .10, g ? .95 : .6, g ? 1.3 : .8, .66, .70, .78, g ? .20 : .10, 0, 1.4);
}
// pé de vela: gira enquanto o piloto faz força; com o motor levando, para com os pedais na horizontal
export function pedala(v, dt) {
  const D = v.S?.pedala, M = v.m.pedal; if (!M) return; const roda = v.vf * dt / .335 * .42; v.ped ||= 0;
  if (D ? v.th > 0 && v.vf > -.1 && (!v.pegou || v.vf < D.ajuda) : v.th > 0 || v.ai) v.ped += roda; else if (D) v.ped += (ceil(v.ped / PI - .03) * PI - v.ped) * (1 - exp(-dt * 6));
  M.rotation.x = v.ped; if (M.estribos) { M.estribos[0].rotation.x = -v.ped; M.estribos[1].rotation.x = v.ped; }
}
