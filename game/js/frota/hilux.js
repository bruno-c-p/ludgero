// Hilux 2006, cabine dupla SRV 3.0 turbodiesel 4x4 (163 cv, 35 kgfm). Modelo em pipeline/frota/hilux.js.
export const CORES = { prata: 0x969b9e, chumbo: 0x3f4348, branco: 0xeceae4, preto: 0x121316, bege: 0x8d8573, vermelho: 0x7d1218, azul: 0x23364f };
const senta = (x, z, o) => ({ em: [x, 0, z], quadril: .785, costas: .32, curva: .32, pe: [.10, .605, .84, .35], ...o });
export default {
  ficha: {
    nome: 'Hilux', L: 5.255, w: .9, wb: 3.085, zf: 1.7425, r: .365, tw: .250, eixo: [.765, .765], y0: .44, h: 1.81, hx: .915, v: 47.5, acc: 5.1, grip: .92, m: 1840, terra: .92, painel: [.375, 1.222, .075],
    // picape de trabalho: alta, pesada, mola de curso longo, tração nas quatro com marcha curta. O turbo demora a encher
    jeito: { peso: .54, mola: 46, amort: 4.4, curso: .14, mergulho: 1.4, rola: 1.35, treme: .95, cg: .7, freio: .8, volante: .74, inercia: 1.22, vao: .21, piso: 1.28, resiste: 2, quatro: .4, morro: .35, marchas: [4.31, 2.33, 1.44, 1, .79], torque: [.9, 1, .95, .8, .55], folga: 1.06, cambio: .22, turbo: { ganho: .2, atraso: .5 } },
    gl: [-.83, 1.5], sg: [-.80, .70], cacamba: { x: .735, z0: -2.418, z1: -.870, y: .842, borda: 1.30, roda: [.555, 1.067, -1.7725, -.9125], cabine: 1.05, capo: 1.2 },
    farol: [.96, 2.42, .62], lanterna: [1.02, -2.60, .80],
    idade: .45, cols: Object.values(CORES), metal: ['prata', 'chumbo', 'preto', 'bege', 'vermelho', 'azul'].map(k => CORES[k]),
  },
  lugares: [{ ...senta(.375, .51), volante: [.375, 1.195, .990, .192] }, senta(-.375, .51), ...[.36, -.36].map(x => senta(x, -.44, { quadril: .775, costas: .22, curva: .50, pe: [.10, .600, .50, 0] }))],
  rua: .12, codigo: 'HILUX', letra: 'H', som: 'hilux',
};
