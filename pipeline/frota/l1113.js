// Mercedes-Benz L-1113, o cara redonda dos anos 70 e 80: bicudo de seis cilindros com carroceria de madeira.
import { caminhao } from './caminhao.js'; export { MATERIAIS, ALIVIO } from './caminhao.js';
export const carro = caminhao({
  L: 7.70, bico: 1.98, piso: 1.08, alto: 2.52, meia: 1.08, base: .66, sobe: .36, paraBarro: -.35, eixo: [.92, .84], cx: .46, zB: .2, pneu: { r: .505, aro: .272, larg: .235, vao: .06, furos: 6 }, arco: { r: .575, y: .53 },
  cab: { W: [[.6, 1.0], [1.2, 1.04], [1.8, 1.03], [2.35, .93], [2.52, .88]], frente: [[.6, .92], [1.75, .90], [1.86, .84], [2.36, .66], [2.52, .56]], teto: [[-.7, 2.44], [-.2, 2.52], [.3, 2.51], [.7, 2.42]], costas: -.60, r: { q: .30, t: .22, c: .24, b: .22, f2: .10 },
    capo: { w: [[.2, .86], [.8, .72], [1.4, .56], [2.0, .46]], topo: [[.2, 1.84], [.9, 1.77], [1.5, 1.68], [1.98, 1.50]], nariz: [[.6, 1.90], [1.0, 1.96], [1.35, 1.95], [1.6, 1.86]], r: { r: .30, f2: .30 } } },
  paralama: { x: 1.07, R: .68, r: .26, c: .18 },
  brisa: [[0, 1.90], [.50, 1.90], [.84, 1.92], [.79, 2.28], [.50, 2.34], [0, 2.35]], janela: [[.62, 1.88], [.60, 2.02], [.47, 2.30], [-.20, 2.32], [-.24, 1.88]], porta: [[.70, 1.06], [.72, 1.84], [.62, 2.08], [.50, 2.36], [-.26, 2.38], [-.32, 1.84], [-.32, 1.06]], puxa: 1.72, puxador: 'barra', vigia: [[0, 1.92], [.62, 1.92], [.58, 2.26], [0, 2.28]],
  grades: [{ P: [[0, .98], [.26, .98], [.36, 1.08], [.36, 1.34], [.24, 1.44], [0, 1.45]], barras: 6, r: .05, prof: .05, aro: 'cromo', matB: 'cromo', larg: .010 }], farois: [{ c: [.76, 1.00, .092] }, { P: [[.70, 1.20], [.70, 1.25], [.82, 1.25], [.82, 1.20]], cor: 'ambar', fundura: .8 }],
  riscos: [(x, y, z) => Math.max(1.60 - y - (z < 1 ? 0 : -(z - 1) * -.10), z - 1.90, .82 - z)], choque: { y: .74, h: .10, f: .05, x: 1.04 }, espelho: { c: [1.34, 1.98, .66], w: .085, h: .15, f: .025, haste: 'chassi', bracos: [[2.24, .52], [1.70, .74]] }, nomes: [['MERCEDES', 0, 1.52, .042]], nomesL: [['L-1113', 1.12, 1.52, .060]], emb: [1.40, .075], teto: { buzina: 1 },
  chassi: { y: .94, frente: .95, tras: [4.83], lama: 0, lados: [['tanque', 1, .35, .45, .25], ['caixa', -1, .55, .28, .20], ['estepe', -1, -1.0]] }, placa: .58,
  dentro: { motor: 0, vy: .96, vz: .30, almofada: 'redonda', raios: 2 }, carga: { tipo: 'madeira', z0: -3.84, z1: 1.18, y: 1.18, x: 1.20, h: .62, tabuas: 3, cor: 'madeira', filete: ['tintaM', 'tintaV', 'tintaM'], frase: 'DEUS E FIEL' },
});
