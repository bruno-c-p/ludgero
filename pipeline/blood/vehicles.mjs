import fs from 'fs'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { readVehicle } from '../frota/vehicle_file.mjs';
async function normal(name) {
  for (const f of ['.bin', '.perto.bin']) {
    const file = new URL(`../../game/data/frota/${name}${f}`, import.meta.url); if (!fs.existsSync(file)) continue;
    const { J } = readVehicle(name + f); if (J.vivo?.volante) return J.vivo.volante.n;
  }
  return [0, .503, -.864];
}
const weightedMedian = (L, k) => { L.sort((p, q) => p[k] - q[k]); let s = L.reduce((t, p) => t + p[3], 0) / 2; for (const p of L) if ((s -= p[3]) <= 0) return p[k]; };
async function lenses(name, isMoto, S) {
  const file = new URL(`../../game/data/frota/${name}.bin`, import.meta.url), G = {}; let turns = 0;
  if (fs.existsSync(file)) {
    const { J, body } = readVehicle(name + '.bin'), b = new Uint8Array(body).buffer, o = 0;
    for (const q of J.pecas) G[q.nome] = { p: new Int16Array(b, o + q.p, q.n * 4), k: J.L / 32767, a: new Uint8Array(b, o + q.a, q.n * 4), i: q.n < 65536 ? new Uint16Array(b, o + q.i, q.ni) : new Uint32Array(b, o + q.i, q.ni) };
  }
  const measure = (g, e) => {
    const L = []; if (!g) return null;
    for (let i = 0; i < g.i.length; i += 3) {
      const T = [0, 1, 2].map(k => g.i[i + k]); if (!(e > 0 ? [2, 8, 10, 12] : [3]).includes(g.a[T[0] * 4 + 3])) continue;
      const [A, B, C] = T.map(j => [0, 1, 2].map(k => g.p[j * 4 + k] * g.k)), x = Math.abs(A[0] + B[0] + C[0]) / 3, y = (A[1] + B[1] + C[1]) / 3, z = (A[2] + B[2] + C[2]) / 3; if (z * e < 0 || !isMoto && x < .2) continue;
      const s = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])); if (s > 0) L.push([x, y, z, s]);
    }
    return L.length ? [isMoto ? 0 : weightedMedian(L, 0), weightedMedian(L, 1), weightedMedian(L, 2)] : null;
  };
  const F = [1, -1].flatMap(e => { let p = measure(G.inteiro1, e) || measure(G.vidro1, e); if (e > 0 && G.garfo0 && measure(G.garfo0, e)) turns = 1; return p || [isMoto ? 0 : S.hx * .7, isMoto ? .8 : .7, (S.L / 2 - .08) * e]; });
  return { lentes: list(F, 6), farol_vira: !!turns };
}
const DEFAULTS = { mola: 74, amort: 6.2, curso: .085, mergulho: 1, rola: 1, treme: 1, peso: 0, cg: .5, inercia: 1, freio: 1, volante: 1, frente: 1, tras: 1, solta: .8, morro: 0, alta: 0, piso: 1, vao: .15, quatro: 0, kick: 0, folga: 1.05, cambio: .17, resiste: 1 };
const n = x => { const s = String(+(+x).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; }, list = (L, t, f = 0) => '[' + Array.from({ length: t }, (_, i) => f ? '0x' + (L[i] ?? 0).toString(16).toUpperCase().padStart(6, '0') : n(L[i] ?? 0)).join(', ') + ']';
const BIKE = { nome: 'Bicicleta', L: 1.7, w: .30, hx: .30, wb: 1.07, zf: .55, r: .335, h: 1.0, v: 9.5, acc: 2.3, grip: .95, m: 95, idade: .3, caida: .10, garfo: { pv: [.84, .36], rk: .31 }, pedala: {}, grau: { eq: .80, raspa: 1.50, sobe: 7.6, cai: 4.8, segura: 3.2 }, pose: { punho: [.312, 1.172, .325], pe: [.15, .312, .127], senta: [1.035, -.285], tronco: .34, bb: [.29, -.06], pv: .172, chao: [.30, -.10] } };
const ALL = { ...FROTA, bici: { ficha: { ...BIKE, cols: [0x2f6f8f, 0xa02820, 0x1c1d20, 0x3f7a4a, 0xc9c6bc] }, moto: 1 }, barra: { ficha: { ...BIKE, cols: [0x24406e, 0x7a1a20, 0x202226, 0x5f6b3a] }, moto: 1 }, caixote: { ficha: { ...BIKE, cols: [0xb86a1c, 0x1f5a5c, 0x8b8f94] }, moto: 1 } };
const rows = [], names = [], titles = []; for (const [k, c] of Object.entries(ALL)) {
  const S = c.ficha, J = { ...DEFAULTS, ...S.jeito }, hz = S.L / 2, wb = S.wb || 2.4, zf = S.zf ?? wb / 2, a = J.peso ? wb * (1 - J.peso) : S.cm ?? zf, ex = S.eixo || [S.hx * .82, S.hx * .82], m = J.marchas || [], t = J.torque || [.7, .92, 1, .96, .82], tb = J.turbo || { ganho: 0, atraso: 1 };
  const F = { v: S.v, acc: S.acc, grip: S.grip || 1, hx: S.hx, hz, h: S.h, wb, zf, a, ef: ex[0], et: ex[1], r: S.r, massa: S.m, load: S.load || 0, k2: ((2 * hz) ** 2 + (2 * S.hx) ** 2) / 12 * J.inercia, terra: S.terra || .62, rua: c.rua || 0, ganho: tb.ganho, atraso: tb.atraso, idade: S.idade ?? .3, relogio: S.relogio || 140, capo: S.gl ? S.gl[1] - .28 : 0, eixo3: S.eixo3 || 0, teto: c.caminhao ? S.teto : S.h };
  for (const q of ['mola', 'amort', 'curso', 'mergulho', 'rola', 'treme', 'cg', 'freio', 'volante', 'frente', 'tras', 'solta', 'morro', 'alta', 'piso', 'vao', 'folga', 'cambio', 'resiste', 'kick']) F[q] = J[q];
  const tires = c.moto ? 2 : c.caminhao ? (S.eixo3 ? 10 : 6) : 4, press = (F.massa + F.load) / (tires * S.tw) / (c.caminhao ? 4 : 1) / 1391; F.squash = c.moto ? 1 : Math.min(1.25, Math.max(.75, Math.sqrt(press)));
  const C = { a: F.a, cg: F.cg, acc: F.acc, freio: F.freio, tras: F.tras, cambio: F.cambio, gears: 1, ...S.traffic };
  const D = S.garfo || { pv: [0, 0], rk: 0 }, P = S.pose || { punho: [0, 0, 0], pe: [0, 0, 0], senta: [0, 0], tronco: 0, chao: [0, 0] }, B = P.bb || [0, 0], W = { eq: .80, raspa: 1.10, sobe: 8, cai: 5, segura: 3.2, min: 1.5, ...(S.pedala ? { min: 1 } : {}), ...S.grau };
  Object.assign(F, { rt: S.rt ?? S.r, gy: D.pv[0], gz: D.pv[1], rk: D.rk, caida: S.caida ?? .2, parado: P.parado ?? .07, tronco: P.tronco, bby: B[0], bbz: B[1], pv: P.pv ?? 0, geq: W.eq, graspa: W.raspa, gsobe: W.sobe, gcai: W.cai, gsegura: W.segura, gmin: W.min });
  const L0 = c.moto ? null : c.lugares[0];
  const seat = l => l ? [l.em[0], l.quadril, l.em[2], l.costas, l.curva, ...l.pe] : [];
  const rider = { pezinho: list(S.pezinho || [], 3), punho: list(P.punho, 3), pe: list(P.pe, 3), senta: list(P.senta, 2), chao: list(P.chao, 2), passa: list(P.passa || [.72, 1.02], 2), tanque: list(P.tanque || [.06, 1, .2], 3), cacamba: list(S.cacamba ? [S.cacamba.x, S.cacamba.z0, S.cacamba.z1, S.cacamba.y, S.cacamba.borda, ...S.cacamba.roda, S.cacamba.cabine, S.cacamba.capo] : [], 11), banco: list(seat(L0), 9), volta: list(L0 ? [...L0.volante || [0, 0, 0, 0], ...await normal(k)] : [], 7), eletrica: !!S.eletrica, pedala: !!S.pedala };
  const passengers = { cabem: Math.min(4, c.lugares?.length || 1), caronas: `[${[1, 2, 3].map(k => list(c.moto ? [] : seat(c.lugares[k]), 9)).join(', ')}]`, senta2: list(P.senta2 || [], 2), pe2: list(P.pe2 || [], 3), mao2: list(P.mao2 || [], 3) };
  F.puxa = J.quatro || (S.dianteira ? 1 : 0); const met = (S.metal || []).reduce((s, x) => s | 1 << S.cols.indexOf(x), 0);
  rows.push({ ...Object.fromEntries(Object.entries(F).map(([a, b]) => [a, n(b)])), moto: !!c.moto, caminhao: !!c.caminhao, marchas: list(m, 6), nm: m.length, torque: list(t, 5), calm: list([C.a, C.cg, C.acc, C.freio, C.tras, C.cambio], 6), calm_gears: !!C.gears, cores: list(S.cols, 11, 1), dentro: list(S.cols.slice(0, 11).map(c => S.dentro?.[c] ?? 0x1b1c1e), 11, 1), nc: Math.min(11, S.cols.length), metal: met, ...rider, ...passengers, ...await lenses(k, c.moto, S) }); names.push(k); titles.push(S.nome);
}
const ALWAYS_WRITTEN = ['v', 'cores'], usual = {};
for (const key of Object.keys(rows[0])) {
  const count = new Map(); for (const row of rows) count.set(`${row[key]}`, (count.get(`${row[key]}`) || 0) + 1);
  const [value, times] = [...count].sort((a, b) => b[1] - a[1])[0]; if (times * 2 > rows.length && !ALWAYS_WRITTEN.includes(key)) usual[key] = value;
}
const withUsual = fields => fields.replace(/pub (\w+): (\[\[f32; 9\]; 3\]|\[\w+; \d+\]|\w+)/g, (field, key) => key in usual ? `${field} = ${usual[key]}` : field);
const written = row => Object.entries(row).filter(([key, value]) => usual[key] !== `${value}`).map(([key, value]) => `${key}: ${value}`).join(', ');
const N = names.length; fs.writeFileSync(new URL('../../blood/jogo/frota.blood', import.meta.url), `namespace jogo

@derive(Copy)
pub struct Ficha {
${withUsual(`    pub v: f32, pub acc: f32, pub grip: f32, pub hx: f32, pub hz: f32, pub h: f32, pub wb: f32, pub zf: f32, pub a: f32, pub ef: f32, pub et: f32, pub r: f32
    pub massa: f32, pub load: f32, pub k2: f32, pub terra: f32, pub rua: f32, pub ganho: f32, pub atraso: f32, pub idade: f32, pub relogio: f32
    pub mola: f32, pub amort: f32, pub curso: f32, pub mergulho: f32, pub rola: f32, pub treme: f32, pub cg: f32, pub freio: f32, pub volante: f32
    pub frente: f32, pub tras: f32, pub solta: f32, pub morro: f32, pub alta: f32, pub piso: f32, pub vao: f32, pub folga: f32, pub cambio: f32, pub resiste: f32, pub kick: f32, pub squash: f32, pub puxa: f32
    pub rt: f32, pub gy: f32, pub gz: f32, pub rk: f32, pub caida: f32, pub parado: f32, pub tronco: f32, pub bby: f32, pub bbz: f32, pub pv: f32
    pub geq: f32, pub graspa: f32, pub gsobe: f32, pub gcai: f32, pub gsegura: f32, pub gmin: f32
    pub pezinho: [f32; 3], pub punho: [f32; 3], pub pe: [f32; 3], pub senta: [f32; 2], pub chao: [f32; 2], pub passa: [f32; 2], pub tanque: [f32; 3], pub cacamba: [f32; 11], pub banco: [f32; 9], pub volta: [f32; 7], pub eletrica: bool, pub pedala: bool
    pub moto: bool, pub marchas: [f32; 6], pub nm: u64, pub torque: [f32; 5], pub calm: [f32; 6], pub calm_gears: bool, pub cores: [u32; 11], pub dentro: [u32; 11], pub nc: u32, pub metal: u32
    pub cabem: u32, pub caronas: [[f32; 9]; 3], pub senta2: [f32; 2], pub pe2: [f32; 3], pub mao2: [f32; 3]
    pub capo: f32
    pub eixo3: f32, pub teto: f32, pub caminhao: bool
    pub lentes: [f32; 6], pub farol_vira: bool`)}
}

pub const VEICULOS: u64 = ${N}
pub const FUSCA: u64 = ${names.indexOf('fusca')}
pub const CG: u64 = ${names.indexOf('cg160')}
pub const BICIS: u64 = ${names.indexOf('bici')}
pub const NOMES: [str; ${N}] = [${names.map(x => `"${x}"`).join(', ')}]
pub const TITULOS: [str; ${N}] = [${titles.map(x => `"${x}"`).join(', ')}]

pub const FROTA: [Ficha; ${N}] = [
${rows.map(row => `    Ficha { ${written(row)} }`).join(',\n')}
]
`); console.log(N, 'vehicles');
