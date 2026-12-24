// Passa as fichas dos veículos (game/js/frota) para a versão em Blood: node pipeline/blood/frota.mjs grava blood/jogo/frota.blood.
import fs from 'fs'; import { FROTA } from '../../game/js/frota/catalogo.js';
const PADRAO = { mola: 74, amort: 6.2, curso: .085, mergulho: 1, rola: 1, treme: 1, peso: 0, cg: .5, inercia: 1, freio: 1, volante: 1, frente: 1, tras: 1, solta: .8, morro: 0, alta: 0, piso: 1, vao: .15, quatro: 0, folga: 1.05, cambio: .17 }; // o mesmo de game/js/fisica.js
const n = x => { const s = String(+(+x).toFixed(5)); return /[.e]/.test(s) ? s : s + '.0'; }, lista = (L, t, f = 0) => '[' + Array.from({ length: t }, (_, i) => f ? '0x' + (L[i] ?? 0).toString(16).toUpperCase().padStart(6, '0') : n(L[i] ?? 0)).join(', ') + ']';
const linhas = [], nomes = [], titulos = []; for (const [k, c] of Object.entries(FROTA)) {
  const S = c.ficha, J = { ...PADRAO, ...S.jeito }, hz = S.L / 2, wb = S.wb || 2.4, zf = S.zf ?? wb / 2, a = J.peso ? wb * (1 - J.peso) : S.cm ?? zf, ex = S.eixo || [S.hx * .82, S.hx * .82], m = J.marchas || [], t = J.torque || [.7, .92, 1, .96, .82], tb = J.turbo || { ganho: 0, atraso: 1 };
  const F = { v: S.v, acc: S.acc, grip: S.grip || 1, hx: S.hx, hz, h: S.h, wb, zf, a, ef: ex[0], et: ex[1], r: S.r, massa: S.m, k2: ((2 * hz) ** 2 + (2 * S.hx) ** 2) / 12 * J.inercia, terra: S.terra || .62, rua: c.rua || 0, ganho: tb.ganho, atraso: tb.atraso, idade: S.idade ?? .3 };
  for (const q of ['mola', 'amort', 'curso', 'mergulho', 'rola', 'treme', 'cg', 'freio', 'volante', 'frente', 'tras', 'solta', 'morro', 'alta', 'piso', 'vao', 'folga', 'cambio']) F[q] = J[q];
  F.puxa = J.quatro || (S.dianteira ? 1 : 0); const met = (S.metal || []).reduce((s, x) => s | 1 << S.cols.indexOf(x), 0);
  linhas.push(`    // ${S.nome}\n    Ficha { ${Object.entries(F).map(([a, b]) => `${a}: ${n(b)}`).join(', ')}, moto: ${!!c.moto}, marchas: ${lista(m, 6)}, nm: ${m.length}, torque: ${lista(t, 5)}, cores: ${lista(S.cols, 11, 1)}, nc: ${Math.min(11, S.cols.length)}, metal: ${met} },`); nomes.push(k); titulos.push(S.nome);
}
const N = nomes.length; fs.writeFileSync(new URL('../../blood/jogo/frota.blood', import.meta.url), `/// Os veículos do jogo. Este arquivo é gravado por pipeline/blood/frota.mjs a partir de game/js/frota: não edite aqui.
namespace jogo

/// Medidas e jeito de andar. \`a\`: do peso ao eixo da frente; \`puxa\`: parte da força que vai para a frente; \`k2\`: resistência a girar.
@derive(Copy)
pub struct Ficha {
    pub v: f32, pub acc: f32, pub grip: f32, pub hx: f32, pub hz: f32, pub h: f32, pub wb: f32, pub zf: f32, pub a: f32, pub ef: f32, pub et: f32, pub r: f32
    pub massa: f32, pub k2: f32, pub terra: f32, pub rua: f32, pub ganho: f32, pub atraso: f32, pub idade: f32
    pub mola: f32, pub amort: f32, pub curso: f32, pub mergulho: f32, pub rola: f32, pub treme: f32, pub cg: f32, pub freio: f32, pub volante: f32
    pub frente: f32, pub tras: f32, pub solta: f32, pub morro: f32, pub alta: f32, pub piso: f32, pub vao: f32, pub folga: f32, pub cambio: f32, pub puxa: f32
    pub moto: bool, pub marchas: [f32; 6], pub nm: u64, pub torque: [f32; 5], pub cores: [u32; 11], pub nc: u32, pub metal: u32
}

pub const VEICULOS: u64 = ${N}
pub const FUSCA: u64 = ${nomes.indexOf('fusca')}
pub const NOMES: [str; ${N}] = [${nomes.map(x => `"${x}"`).join(', ')}]
pub const TITULOS: [str; ${N}] = [${titulos.map(x => `"${x}"`).join(', ')}]

pub const FROTA: [Ficha; ${N}] = [
${linhas.join('\n').replace(/,$/, '')}
]
`); console.log(N, 'veículos');
