// Scania 111 S, o jacaré: bicudo laranja dos anos 70 e 80, trucado com graneleiro.
import { caminhao } from './caminhao.js'; export { MATERIAIS, ALIVIO } from './caminhao.js';
export const carro = caminhao({
  L: 9.80, bico: 2.28, piso: 1.28, alto: 2.76, meia: 1.13, base: .66, sobe: .38, paraBarro: -.35, eixo: [.99, .91], cx: .50, zB: .2, colunaB: 1, pneu: { r: .530, aro: .278, larg: .28, vao: .06 }, arco: { r: .62, y: .56 },
  cab: { W: [[.6, 1.06], [1.3, 1.10], [2.0, 1.09], [2.58, 1.0], [2.76, .95]], frente: [[.6, .90], [1.95, .88], [2.04, .84], [2.56, .70], [2.76, .60]], teto: [[-1.1, 2.70], [-.3, 2.76], [.3, 2.75], [.75, 2.66]], costas: -1.05, r: { q: .22, t: .15, c: .19, b: .14, f2: .08 },
    capo: { w: [[.2, .84], [.9, .70], [1.6, .58], [2.28, .52]], topo: [[.2, 2.0], [.9, 1.95], [1.6, 1.88], [2.28, 1.78]], nariz: [[.6, 2.20], [1.0, 2.24], [1.5, 2.23], [1.9, 2.18]], r: { r: .20, f2: .16 } } },
  paralama: { x: 1.13, R: .74, r: .20, c: .13 },
  brisa: [[0, 2.08], [.60, 2.08], [.92, 2.10], [.87, 2.52], [.60, 2.56], [0, 2.57]], janela: [[.66, 2.02], [.62, 2.20], [.50, 2.52], [-.22, 2.54], [-.25, 2.02]], porta: [[.72, 1.24], [.74, 1.98], [.66, 2.22], [.54, 2.58], [-.28, 2.60], [-.33, 2.0], [-.33, 1.22]], puxa: 1.86, puxador: 'barra', janela2: [[[-.46, 2.10], [-.46, 2.46], [-.82, 2.46], [-.82, 2.10]]],
  grades: [{ P: [[0, .98], [.40, .98], [.42, 1.66], [0, 1.67]], barras: 9, prof: .05, aro: 'cromo', matB: 'aco', larg: .014, fundura: .6 }], farois: [{ c: [.80, 1.02, .098] }, { P: [[.90, 1.22], [.90, 1.28], [1.02, 1.28], [1.02, 1.22]], cor: 'ambar', fundura: 1.2 }], riscos: [(x, y, z) => Math.max(1.78 - y, z - 2.20, .82 - z)],
  choque: { y: .76, h: .13, f: .07, x: 1.12, mat: 'pintura', neblina: .70 }, espelho: { c: [1.42, 2.22, .66], w: .09, h: .18, f: .03, haste: 'chassi', bracos: [[2.48, .56], [1.88, .76]] }, nomes: [['SCANIA', 0, 1.70, .060]], nomesL: [['111 S', 1.60, 1.70, .070]], teto: { buzina: 1, luzes: 5, yl: 2.68 },
  chassi: { y: 1.04, frente: 1.02, tras: [5.30, 6.56], h: .13, lados: [['tanque', 1, .70, .55, .31], ['ar', -1, .9, .40], ['estepe', -1, -.4]] }, placa: .60, dentro: { motor: 0, raios: 2, almofada: 'redonda' }, carga: { tipo: 'graneleiro', z0: -4.86, z1: 1.48, y: 1.32, x: 1.26, h: .80, alto: .62, tabuas: 4, cor: 'madeira', filete: ['tintaM', 'tintaB', 'tintaM', 'tintaB'], frase: 'VOLTO JA', corAlta: 'tintaA' },
});
