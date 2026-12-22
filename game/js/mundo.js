// Sandbox: veículos que ficam sempre à mão pela cidade e marcas discretas no mapa. Sem missões.
import { clamp } from './core.js'; import { W, surf, along, nearestRoad } from './world.js'; import { G, Veh } from './veh.js'; import { LM } from './landmarks.js';
const side = (x, z) => {
  const n = nearestRoad(x, z, r => r.car && r.c !== 'service' && r.c !== 'unknown'), q = along(n.r, clamp(n.t, 5, Math.max(5, n.r.len - 5))), o = n.r.w / 2 - 1;
  const a = (x - q[0]) * -q[3] + (z - q[1]) * q[2] > 0 ? 1 : -1;
  return { x: q[0] - q[3] * o * a, z: q[1] + q[2] * o * a, yaw: Math.atan2(q[2] * a, q[3] * a) };
};
const LETRA = { heli: 'H', barco: 'B', trator: 'T', fusca: 'F', moto: 'M', bici: 'b', bici2: 'b' };
export const mundo = {
  L: {}, t: 0,
  init() {
    // margem do rio mais perto da praça, para a bateira
    const L = this.L; let bi = 0, bd = 1e9;
    W.d.river.forEach((q, i) => { const d = Math.hypot(q[0] - 60, q[1] - 60); if (d < bd && surf(q[0], q[1]) === 6) { bd = d; bi = i; } });
    const rv = W.d.river[bi]; L.ri = bi; L.bank = [rv[0], rv[1]];
    for (let r = 6; r < 60; r += 1.5) { const a = Math.atan2(30 - rv[1], 30 - rv[0]), x = rv[0] + Math.cos(a) * r, z = rv[1] + Math.sin(a) * r; if (surf(x, z) !== 6) { L.bank = [rv[0] + Math.cos(a) * (r + 3), rv[1] + Math.sin(a) * (r + 3)]; break; } }
    L.heli = [LM.campos[1].x, LM.campos[1].z]; this.veiculos(); this.marcas();
  },
  veiculos() { // repõe os que o jogador levou ou destruiu
    const L = this.L, põe = (k, x, z, yaw, cor, id = k) => { if (G.cars.some(v => v.fix === id && !v.gone)) return; const v = new Veh(k, x, z, yaw, cor); v.keep = 1; v.fix = id; };
    põe('heli', L.heli[0], L.heli[1], .6);
    const r = W.d.river[L.ri], q = W.d.river[L.ri + 1]; põe('barco', r[0] + (L.bank[0] - r[0]) * .45, r[1] + (L.bank[1] - r[1]) * .45, Math.atan2(q[0] - r[0], q[1] - r[1]));
    const s = side(LM.praca.x + 30, LM.praca.z + 25); põe('fusca', s.x, s.z, s.yaw, 0x7fb6c8);
    const m = side(LM.praca.x - 25, LM.praca.z + 10); põe('moto', m.x, m.z, m.yaw, 0xa81418);
    const b = side(LM.praca.x + 6, LM.praca.z + 30); põe('bici', b.x, b.z, b.yaw, 0x2f6f8f); const b2 = side(LM.igreja.x + 18, LM.igreja.z + 30); põe('bici', b2.x, b2.z, b2.yaw, 0xa02820, 'bici2');
    const t = side(-420, 2100); põe('trator', t.x, t.z, t.yaw);
  },
  marcas() { G.marks = G.cars.filter(v => v.fix && !v.drv).map(v => ({ x: v.x, z: v.z, sq: 1, s: 6, c: '#e8ece6', l: LETRA[v.fix], n: '' })); },
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 2; for (const v of G.cars) if (v.fix && !v.remoto && v.dmg >= 1 && Math.hypot(v.x - G.P.pos[0], v.z - G.P.pos[2]) > 200) { v.keep = 0; v.fix = 0; this.veiculos(); break; } this.marcas(); },
};
