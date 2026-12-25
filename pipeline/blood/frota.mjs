// Passa as fichas dos veículos (game/js/frota) para a versão em Blood: node pipeline/blood/frota.mjs grava blood/jogo/frota.blood.
import fs from 'fs'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { abre } from '../../game/js/aperto.js';
// para onde olha o meio do volante, gravado no arquivo do veículo; sem ele, a inclinação de costume (chars.js, noCarro)
async function normal(nome) {
  for (const f of ['.bin', '.perto.bin']) {
    const arq = new URL(`../../game/data/frota/${nome}${f}`, import.meta.url); if (!fs.existsSync(arq)) continue;
    const b = (await abre('data:;base64,' + fs.readFileSync(arq).toString('base64'))).buffer, J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, new DataView(b).getUint32(0, true)))); if (J.vivo?.volante) return J.vivo.volante.n;
  }
  return [0, .503, -.864];
}
// meio das lentes de um lado, medido na malha como em pipeline/gerador/js/frota/luzes.js: x, y, z da frente, x, y, z de trás e se o farol vira com o guidão
const meio = (L, k) => { L.sort((p, q) => p[k] - q[k]); let s = L.reduce((t, p) => t + p[3], 0) / 2; for (const p of L) if ((s -= p[3]) <= 0) return p[k]; };
async function lentes(nome, moto, S) {
  const arq = new URL(`../../game/data/frota/${nome}.bin`, import.meta.url), G = {}; let vira = 0;
  if (fs.existsSync(arq)) {
    const b = (await abre('data:;base64,' + fs.readFileSync(arq).toString('base64'))).buffer, n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
    for (const q of J.pecas) G[q.nome] = { p: new Int16Array(b, o + q.p, q.n * 4), k: J.L / 32767, a: new Uint8Array(b, o + q.a, q.n * 4), i: q.n < 65536 ? new Uint16Array(b, o + q.i, q.ni) : new Uint32Array(b, o + q.i, q.ni) };
  }
  const mede = (g, e) => {
    const L = []; if (!g) return null;
    for (let i = 0; i < g.i.length; i += 3) {
      const T = [0, 1, 2].map(k => g.i[i + k]); if (!(e > 0 ? [2, 8, 10, 12] : [3]).includes(g.a[T[0] * 4 + 3])) continue;
      const [A, B, C] = T.map(j => [0, 1, 2].map(k => g.p[j * 4 + k] * g.k)), x = Math.abs(A[0] + B[0] + C[0]) / 3, y = (A[1] + B[1] + C[1]) / 3, z = (A[2] + B[2] + C[2]) / 3; if (z * e < 0 || !moto && x < .2) continue; // no meio do carro é a terceira luz de freio
      const s = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])); if (s > 0) L.push([x, y, z, s]);
    }
    return L.length ? [moto ? 0 : meio(L, 0), meio(L, 1), meio(L, 2)] : null;
  };
  const F = [1, -1].flatMap(e => { let p = mede(G.inteiro1, e) || mede(G.vidro1, e); if (e > 0 && G.garfo0 && mede(G.garfo0, e)) vira = 1; return p || [moto ? 0 : S.hx * .7, moto ? .8 : .7, (S.L / 2 - .08) * e]; });
  return `, lentes: ${lista(F, 6)}, farol_vira: ${!!vira}`;
}
const PADRAO = { mola: 74, amort: 6.2, curso: .085, mergulho: 1, rola: 1, treme: 1, peso: 0, cg: .5, inercia: 1, freio: 1, volante: 1, frente: 1, tras: 1, solta: .8, morro: 0, alta: 0, piso: 1, vao: .15, quatro: 0, folga: 1.05, cambio: .17, resiste: 1 }; // o mesmo de pipeline/gerador/js/fisica.js
const n = x => { const s = String(+(+x).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; }, lista = (L, t, f = 0) => '[' + Array.from({ length: t }, (_, i) => f ? '0x' + (L[i] ?? 0).toString(16).toUpperCase().padStart(6, '0') : n(L[i] ?? 0)).join(', ') + ']';
// bicicletas comuns: no jogo em JavaScript são feitas em código (cars.js e montaria.js); os arquivos vêm de pipeline/blood/bici.mjs
const BICI = { nome: 'Bicicleta', L: 1.7, w: .30, hx: .30, wb: 1.07, zf: .55, r: .335, h: 1.0, v: 9.5, acc: 2.3, grip: .95, m: 95, idade: .3, caida: .10, garfo: { pv: [.84, .36], rk: .31 }, pedala: {}, grau: { eq: .80, raspa: 1.50, sobe: 7.6, cai: 4.8, segura: 3.2 }, pose: { punho: [.312, 1.172, .325], pe: [.15, .312, .127], senta: [1.035, -.285], tronco: .34, bb: [.29, -.06], pv: .172, chao: [.30, -.10] } };
const TODOS = { ...FROTA, bici: { ficha: { ...BICI, cols: [0x2f6f8f, 0xa02820, 0x1c1d20, 0x3f7a4a, 0xc9c6bc] }, moto: 1 }, barra: { ficha: { ...BICI, cols: [0x24406e, 0x7a1a20, 0x202226, 0x5f6b3a] }, moto: 1 }, caixote: { ficha: { ...BICI, cols: [0xb86a1c, 0x1f5a5c, 0x8b8f94] }, moto: 1 } };
const linhas = [], nomes = [], titulos = []; for (const [k, c] of Object.entries(TODOS)) {
  const S = c.ficha, J = { ...PADRAO, ...S.jeito }, hz = S.L / 2, wb = S.wb || 2.4, zf = S.zf ?? wb / 2, a = J.peso ? wb * (1 - J.peso) : S.cm ?? zf, ex = S.eixo || [S.hx * .82, S.hx * .82], m = J.marchas || [], t = J.torque || [.7, .92, 1, .96, .82], tb = J.turbo || { ganho: 0, atraso: 1 };
  const F = { v: S.v, acc: S.acc, grip: S.grip || 1, hx: S.hx, hz, h: S.h, wb, zf, a, ef: ex[0], et: ex[1], r: S.r, massa: S.m, k2: ((2 * hz) ** 2 + (2 * S.hx) ** 2) / 12 * J.inercia, terra: S.terra || .62, rua: c.rua || 0, ganho: tb.ganho, atraso: tb.atraso, idade: S.idade ?? .3, relogio: S.relogio || 140, capo: S.gl ? S.gl[1] - .28 : 0 };
  for (const q of ['mola', 'amort', 'curso', 'mergulho', 'rola', 'treme', 'cg', 'freio', 'volante', 'frente', 'tras', 'solta', 'morro', 'alta', 'piso', 'vao', 'folga', 'cambio', 'resiste']) F[q] = J[q];
  // duas rodas: raio de trás, garfo, pose de quem dirige e jeito de empinar (campos explicados em pipeline/gerador/js/frota/duas.js e pipeline/gerador/js/grau.js)
  const D = S.garfo || { pv: [0, 0], rk: 0 }, P = S.pose || { punho: [0, 0, 0], pe: [0, 0, 0], senta: [0, 0], tronco: 0, chao: [0, 0] }, B = P.bb || [0, 0], W = { eq: .80, raspa: 1.10, sobe: 8, cai: 5, segura: 3.2, min: 1.5, ...(S.pedala ? { min: 1 } : {}), ...S.grau };
  Object.assign(F, { rt: S.rt ?? S.r, gy: D.pv[0], gz: D.pv[1], rk: D.rk, caida: S.caida ?? .2, parado: P.parado ?? .07, tronco: P.tronco, bby: B[0], bbz: B[1], pv: P.pv ?? 0, geq: W.eq, graspa: W.raspa, gsobe: W.sobe, gcai: W.cai, gsegura: W.segura, gmin: W.min });
  const L0 = c.moto ? null : c.lugares[0]; // onde senta quem dirige: quadril (x, y, z), costas, coluna e pés; e o volante (x, y, z, raio)
  const V3 = `pezinho: ${lista(S.pezinho || [], 3)}, punho: ${lista(P.punho, 3)}, pe: ${lista(P.pe, 3)}, senta: ${lista(P.senta, 2)}, chao: ${lista(P.chao, 2)}, passa: ${lista(P.passa || [.72, 1.02], 2)}, tanque: ${lista(P.tanque || [.06, 1, .2], 3)}, cacamba: ${lista(S.cacamba ? [S.cacamba.x, S.cacamba.z0, S.cacamba.z1, S.cacamba.y, S.cacamba.borda, ...S.cacamba.roda, S.cacamba.cabine, S.cacamba.capo] : [], 11)}, banco: ${lista(L0 ? [L0.em[0], L0.quadril, L0.em[2], L0.costas, L0.curva, ...L0.pe] : [], 9)}, volta: ${lista(L0 ? [...L0.volante || [0, 0, 0, 0], ...await normal(k)] : [], 7)}, eletrica: ${!!S.eletrica}, pedala: ${!!S.pedala}`;
  const assento = l => l ? [l.em[0], l.quadril, l.em[2], l.costas, l.curva, ...l.pe] : [], cabem = Math.min(4, c.lugares?.length || 1), G3 = `, cabem: ${cabem}, caronas: [${[1, 2, 3].map(k => lista(c.moto ? [] : assento(c.lugares[k]), 9)).join(', ')}], senta2: ${lista(P.senta2 || [], 2)}, pe2: ${lista(P.pe2 || [], 3)}, mao2: ${lista(P.mao2 || [], 3)}`; // o servidor de salas conta até 4 lugares
  F.puxa = J.quatro || (S.dianteira ? 1 : 0); const met = (S.metal || []).reduce((s, x) => s | 1 << S.cols.indexOf(x), 0);
  linhas.push(`    // ${S.nome}\n    Ficha { ${Object.entries(F).map(([a, b]) => `${a}: ${n(b)}`).join(', ')}, moto: ${!!c.moto}, marchas: ${lista(m, 6)}, nm: ${m.length}, torque: ${lista(t, 5)}, cores: ${lista(S.cols, 11, 1)}, dentro: ${lista(S.cols.slice(0, 11).map(c => S.dentro?.[c] ?? 0x1b1c1e), 11, 1)}, nc: ${Math.min(11, S.cols.length)}, metal: ${met}, ${V3}${G3}${await lentes(k, c.moto, S)} },`); nomes.push(k); titulos.push(S.nome);
}
const N = nomes.length; fs.writeFileSync(new URL('../../blood/jogo/frota.blood', import.meta.url), `/// Os veículos do jogo. Este arquivo é gravado por pipeline/blood/frota.mjs a partir de game/js/frota: não edite aqui.
namespace jogo

/// Medidas e jeito de andar. \`relogio\`: até quanto marca o velocímetro das motos. \`a\`: do peso ao eixo da frente; \`puxa\`: parte da força que vai para a frente; \`k2\`: resistência a girar.
@derive(Copy)
pub struct Ficha {
    pub v: f32, pub acc: f32, pub grip: f32, pub hx: f32, pub hz: f32, pub h: f32, pub wb: f32, pub zf: f32, pub a: f32, pub ef: f32, pub et: f32, pub r: f32
    pub massa: f32, pub k2: f32, pub terra: f32, pub rua: f32, pub ganho: f32, pub atraso: f32, pub idade: f32, pub relogio: f32
    pub mola: f32, pub amort: f32, pub curso: f32, pub mergulho: f32, pub rola: f32, pub treme: f32, pub cg: f32, pub freio: f32, pub volante: f32
    pub frente: f32, pub tras: f32, pub solta: f32, pub morro: f32, pub alta: f32, pub piso: f32, pub vao: f32, pub folga: f32, pub cambio: f32, pub resiste: f32, pub puxa: f32
    // carro: \`banco\` é o quadril de quem dirige (x, y, z), costas, coluna e pés; \`volta\` é o volante (x, y, z, raio) e para onde o meio dele olha
    // duas rodas: raio de trás; ponto do eixo de direção e ângulo do garfo; quanto o corpo deitado fica do chão; quanto deita parada; coluna; pé de vela; empinada
    pub rt: f32, pub gy: f32, pub gz: f32, pub rk: f32, pub caida: f32, pub parado: f32, pub tronco: f32, pub bby: f32, pub bbz: f32, pub pv: f32
    pub geq: f32, pub graspa: f32, pub gsobe: f32, pub gcai: f32, pub gsegura: f32, pub gmin: f32
    pub pezinho: [f32; 3], pub punho: [f32; 3], pub pe: [f32; 3], pub senta: [f32; 2], pub chao: [f32; 2], pub passa: [f32; 2], pub tanque: [f32; 3], pub cacamba: [f32; 11], pub banco: [f32; 9], pub volta: [f32; 7], pub eletrica: bool, pub pedala: bool
    pub moto: bool, pub marchas: [f32; 6], pub nm: u64, pub torque: [f32; 5], pub cores: [u32; 11], pub dentro: [u32; 11], pub nc: u32, pub metal: u32
    /// quantos cabem; onde sentam os outros (como \`banco\`); na moto, quadril, pé e mão da garupa
    pub cabem: u32, pub caronas: [[f32; 9]; 3], pub senta2: [f32; 2], pub pe2: [f32; 3], pub mao2: [f32; 3]
    /// na câmera do capô, quantos metros à frente do meio do carro ela fica
    pub capo: f32
    /// meio da lente do farol e da lanterna (x, y, z), e se o farol vira com o guidão
    pub lentes: [f32; 6], pub farol_vira: bool
}

pub const VEICULOS: u64 = ${N}
pub const FUSCA: u64 = ${nomes.indexOf('fusca')}
pub const CG: u64 = ${nomes.indexOf('cg160')}
/// Daqui em diante são as bicicletas comuns, sem motor.
pub const BICIS: u64 = ${nomes.indexOf('bici')}
pub const NOMES: [str; ${N}] = [${nomes.map(x => `"${x}"`).join(', ')}]
pub const TITULOS: [str; ${N}] = [${titulos.map(x => `"${x}"`).join(', ')}]

pub const FROTA: [Ficha; ${N}] = [
${linhas.join('\n').replace(/,$/, '')}
]
`); console.log(N, 'veículos'); process.exit(0); // o canal do aperto.js seguraria o processo
