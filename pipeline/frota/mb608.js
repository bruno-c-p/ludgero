// Mercedes-Benz L 608 D, a primeira 608 dos anos 70 e 80: leve, focinho curto e farol redondo.
import { caminhao } from './caminhao.js'; export { MATERIAIS, ALIVIO } from './caminhao.js';
export const carro = caminhao({ teto: { sol: [2.06, .13, .08] }, zonas: [[(x, y, z) => z < .75 ? 1 : Math.abs(y - .96) - .15, 'preto']],
  L: 5.90, bico: 1.24, piso: .82, alto: 2.26, meia: 1.02, base: .48, sobe: .30, paraBarro: -.2, eixo: [.86, .76], cx: .44, zB: .3, pneu: { r: .392, aro: .212, larg: .19, vao: .04, furos: 6 },
  cab: { W: [[.45, .98], [1.0, 1.02], [1.5, 1.01], [2.05, .93], [2.26, .86]], frente: [[.45, 1.16], [.75, 1.21], [1.22, 1.18], [1.42, 1.08], [1.50, 1.01], [2.10, .76], [2.26, .64]], teto: [[-.6, 2.20], [-.1, 2.26], [.3, 2.25], [.7, 2.14]], costas: -.58, r: { q: .17, t: .13, c: .16, b: .12, f2: .06 }},
  brisa: [[0, 1.50], [.55, 1.50], [.88, 1.53], [.82, 2.02], [.50, 2.08], [0, 2.09]], janela: [[.68, 1.46], [.62, 1.68], [.48, 2.04], [-.20, 2.06], [-.22, 1.46]], porta: [[.76, .90], [.78, 1.42], [.66, 1.72], [.52, 2.10], [-.26, 2.12], [-.30, 1.44], [-.30, .80], [-.02, .80]], puxa: 1.32, puxador: 'barra', vigia: [[0, 1.52], [.60, 1.52], [.56, 1.98], [0, 2.0]],
  grades: [{ P: [[0, .84], [.56, .84], [.56, 1.08], [0, 1.08]], barras: 5, prof: .04 }], farois: [{ P: [[.59, .86], [.59, 1.06], [.86, 1.06], [.86, .86]], conchas: [[.725, .96, .085]] }, { P: [[.90, .88], [.90, 1.04], [.97, 1.04], [.97, .88]], cor: 'ambar', fundura: .8 }], choque: { y: .56, h: .085, f: .05, x: 1.0 },
  espelho: { c: [1.24, 1.66, .74], w: .075, h: .13, f: .022, haste: 'chassi', bracos: [[1.92, .56], [1.40, .78]] }, nomesL: [['L 608 D', .60, 1.22, .050]], emb: [.96, .085],
  chassi: { y: .76, h: .09, frente: .88, tras: [3.50], lados: [['tanque', 1, .10, .36, .20], ['caixa', -1, .15, .22, .17]] }, placa: .56,
  dentro: { motor: .13, almofada: 'redonda', raios: 2, vr: .21 }, carga: { tipo: 'madeira', z0: -2.94, z1: 1.00, y: .98, x: 1.06, h: .48, tabuas: 2, cor: 'tintaA', filete: ['tintaB', 'tintaM'], ferro: 'chassi', carga: 'verdura', cheia: .7 },
});
