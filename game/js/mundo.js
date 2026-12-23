// Sandbox: veículos que ficam sempre à mão pela cidade e marcas discretas no mapa. Sem missões.
import { clamp } from './core.js'; import { W, surf, along, nearestRoad } from './world.js'; import { G, Veh } from './veh.js'; import { LM } from './landmarks.js'; import { FROTA } from './frota/catalogo.js'; import { CORES as CORES_FOCUS } from './frota/focus.js'; import { CORES as CORES_GOL } from './frota/gol.js'; import { CORES as CORES_HILUX } from './frota/hilux.js'; import { CORES as CORES_OPALA } from './frota/opala.js'; import { CORES as CORES_MOT } from './frota/motorizada.js'; import { CORES_BIZ } from './frota/biz.js'; import { CORES as CORES_307 } from './frota/p307.js'; import { CORES as CORES_SANDERO } from './frota/sandero.js'; import { CORES as CORES_ONIX } from './frota/onix.js';
const side = (x, z) => {
  const n = nearestRoad(x, z, r => r.car && r.c !== 'service' && r.c !== 'unknown'), q = along(n.r, clamp(n.t, 5, Math.max(5, n.r.len - 5))), o = n.r.w / 2 - 1;
  const a = (x - q[0]) * -q[3] + (z - q[1]) * q[2] > 0 ? 1 : -1;
  return { x: q[0] - q[3] * o * a, z: q[1] + q[2] * o * a, yaw: Math.atan2(q[2] * a, q[3] * a) };
};
const LETRA = { ...Object.fromEntries(Object.entries(FROTA).map(([k, c]) => [k, c.letra])), moto: 'M', bici: 'b', bici2: 'b' };
export const mundo = {
  L: {}, t: 0,
  init() {
    this.veiculos(); this.marcas();
  },
  veiculos() { // repõe os que o jogador levou ou destruiu
    const L = this.L, põe = (k, x, z, yaw, cor, id = k) => { if (G.cars.some(v => v.fix === id && !v.gone)) return; const v = new Veh(k, x, z, yaw, cor); v.keep = 1; v.fix = id; };
    const s = side(LM.praca.x + 30, LM.praca.z + 25); põe('fusca', s.x, s.z, s.yaw, 0x7fb6c8); põe('gol', s.x - Math.sin(s.yaw) * 10 + Math.cos(s.yaw) * .5, s.z - Math.cos(s.yaw) * 10 - Math.sin(s.yaw) * .5, s.yaw, CORES_GOL.verde); põe('opala', s.x + Math.sin(s.yaw) * 10, s.z + Math.cos(s.yaw) * 10, s.yaw, CORES_OPALA.vermelho); // na mesma guia: o Gol atrás do Fusca e o Opala na frente, com folga para manobrar
    põe('sandero', s.x - Math.sin(s.yaw) * 20 + Math.cos(s.yaw) * .5, s.z - Math.cos(s.yaw) * 20 - Math.sin(s.yaw) * .5, s.yaw, CORES_SANDERO.vermelho); // atrás do Gol
    põe('p307', s.x + Math.sin(s.yaw) * 27, s.z + Math.cos(s.yaw) * 27, s.yaw, CORES_307.prata); põe('focus', s.x + Math.sin(s.yaw) * 36.5, s.z + Math.cos(s.yaw) * 36.5, s.yaw, CORES_FOCUS.prata); // e o 307 e o Focus adiante, depois da bicicleta
    põe('onix', s.x + Math.sin(s.yaw) * 52, s.z + Math.cos(s.yaw) * 52, s.yaw, CORES_ONIX.prata); // e o Onix na outra ponta, depois da segunda bicicleta
    // motos, motorizada e Biz lado a lado, de frente para a rua: cada uma sai reto sem encostar na outra
    const m = side(LM.praca.x - 25, LM.praca.z + 10); [['eletrica', 0x7fb8a8], ['moto', 0xa81418], ['xre', 0x9c1008], ['motorizada', CORES_MOT.azul], ['biz', CORES_BIZ.vermelho]].forEach(([k, cor], i) => { const d = (1 - i) * 1.7; põe(k, m.x + Math.sin(m.yaw) * d, m.z + Math.cos(m.yaw) * d, m.yaw + .87, cor); });
    põe('hilux', m.x - Math.sin(m.yaw) * 8 - Math.cos(m.yaw) * 2.8, m.z - Math.cos(m.yaw) * 8 + Math.sin(m.yaw) * 2.8, m.yaw - .87, CORES_HILUX.prata); // de frente para a praça, na vaga em ângulo que os Fuscas deixam livre ao lado das motos
    const b = side(LM.praca.x + 6, LM.praca.z + 30); põe('bici', b.x, b.z, b.yaw, 0x2f6f8f); const b2 = side(LM.igreja.x + 18, LM.igreja.z + 30); põe('bici', b2.x, b2.z, b2.yaw, 0xa02820, 'bici2');
  },
  marcas() { G.marks = G.cars.filter(v => v.fix && !v.drv).map(v => ({ x: v.x, z: v.z, sq: 1, s: 6, c: '#e8ece6', l: LETRA[v.fix], n: '' })); },
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 2; for (const v of G.cars) if (v.fix && !v.remoto && v.dmg >= 1 && Math.hypot(v.x - G.P.pos[0], v.z - G.P.pos[2]) > 200) { v.keep = 0; v.fix = 0; this.veiculos(); break; } this.marcas(); },
};
