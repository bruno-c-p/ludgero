// Mercedes-Benz L-1113, o cara redonda dos anos 70 e 80: bicudo de seis cilindros com carroceria de madeira.
import { caminhao } from './caminhao.js'; export { MATERIAIS, ALIVIO } from './caminhao.js';
export const carro = caminhao({ barra: [[[-.60, 1.135], [.60, 1.135]], .010, 'cromo'],
  L: 7.70, bico: 1.98, piso: 1.08, alto: 2.52, meia: 1.08, base: .66, sobe: .36, paraBarro: -.35, eixo: [.92, .84], cx: .46, zB: .2, pneu: { r: .505, aro: .272, larg: .235, vao: .06, furos: 6 }, arco: { r: .575, y: .53 },
  cab: { W: [[.6, 1.0], [1.2, 1.04], [1.8, 1.03], [2.35, .93], [2.52, .88]], frente: [[.6, .92], [1.75, .90], [1.86, .84], [2.36, .66], [2.52, .56]], teto: [[-.7, 2.44], [-.2, 2.52], [.3, 2.51], [.7, 2.42]], costas: -.60, r: { q: .32, t: .22, c: .26, b: .22, f2: .12 },
    capo: { w: [[.2, 1.02], [.9, 1.02], [1.5, .98], [1.98, .92]], topo: [[.2, 1.84], [.9, 1.79], [1.4, 1.68], [1.98, 1.44]], nariz: [[.6, 1.90], [.9, 1.95], [1.2, 1.94], [1.45, 1.84], [1.7, 1.66]], r: { r: .24, f2: .20 } }},
  paralama: { x: 1.10, R: .65, r: .20, c: .14 },
  brisa: [[0, 1.90], [.50, 1.90], [.84, 1.92], [.79, 2.28], [.50, 2.34], [0, 2.35]], janela: [[.62, 1.88], [.60, 2.02], [.47, 2.30], [-.20, 2.32], [-.24, 1.88]], porta: [[.70, 1.06], [.72, 1.84], [.62, 2.08], [.50, 2.36], [-.26, 2.38], [-.32, 1.84], [-.32, 1.06]], puxa: 1.72, puxador: 'barra', vigia: [[0, 1.92], [.62, 1.92], [.58, 2.26], [0, 2.28]],
  grades: [{ P: [[0, .97], [.52, .99], [.64, 1.06], [.62, 1.22], [.50, 1.28], [0, 1.30]], barras: 5, prof: .05, aro: 'cromo', matB: 'grade', fundura: .7 }], farois: [{ c: [.78, 1.12, .100] }, { P: [[.90, 1.30], [.90, 1.35], [1.0, 1.35], [1.0, 1.30]], cor: 'ambar', fundura: .9 }],
  riscos: [(x, y, z) => Math.max(1.40 - y, z - 1.90, .84 - z)], choque: { y: .76, h: .10, f: .06, x: 1.07 }, espelho: { c: [1.34, 1.98, .66], w: .085, h: .15, f: .025, haste: 'chassi', bracos: [[2.24, .52], [1.70, .74]] }, nomes: [], nomesL: [['L-1113', .30, 1.62, .055]], emb: [1.135, .125], teto: { buzina: 1 },
  chassi: { y: .94, frente: .95, tras: [4.83], lama: 0, lados: [['tanque', 1, .35, .45, .25], ['caixa', -1, .55, .28, .20], ['estepe', -1, -1.0]] }, placa: .58,
  dentro: { motor: 0, vy: .96, vz: .30, almofada: 'redonda', raios: 2 }, carga: { tipo: 'madeira', z0: -3.84, z1: 1.18, y: 1.18, x: 1.20, h: .62, tabuas: 3, cor: 'madeira', filete: ['tintaM', 'tintaV', 'tintaM'], frase: 'DEUS E FIEL' },
});
