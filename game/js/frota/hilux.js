// Hilux 2006, cabine dupla SRV 3.0 turbodiesel 4x4. Modelo em pipeline/frota/hilux.js.
export const CORES = { prata: 0x969b9e, chumbo: 0x3f4348, branco: 0xeceae4, preto: 0x121316, bege: 0x8d8573, vermelho: 0x7d1218, azul: 0x23364f };
const senta = (x, z, o) => ({ em: [x, 0, z], quadril: .785, costas: .32, curva: .32, pe: [.10, .605, .69, .35], ...o });
export default {
  ficha: {
    nome: 'Hilux', L: 5.255, w: .9, wb: 3.085, zf: 1.7425, r: .365, tw: .250, eixo: [.755, .755], y0: .44, h: 1.81, hx: .915, v: 45, acc: 3.3, grip: .93, m: 1820, quatro: 1, curso: 1, painel: [.375, 1.222, .075],
    gl: [-.83, 1.5], sg: [-.80, .70], cacamba: { x: .72, z0: -2.41, z1: -1.07, y: .852 },
    idade: .45, cols: Object.values(CORES), metal: ['prata', 'chumbo', 'preto', 'bege', 'vermelho', 'azul'].map(k => CORES[k]),
  },
  lugares: [{ ...senta(.375, .36), volante: [.375, 1.195, .840, .192] }, senta(-.375, .36), ...[.36, -.36].map(x => senta(x, -.52, { quadril: .775, costas: .22, curva: .50, pe: [.10, .600, .40, 0] }))],
  rua: .12, codigo: 'HILUX', letra: 'H', som: 'gol',
};
