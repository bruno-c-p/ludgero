// Volvo FH 540 6x4, cabine Globetrotter: cavalo mecânico, o pesado mais vendido do país.
import { caminhao } from './caminhao.js'; export { MATERIAIS, ALIVIO } from './caminhao.js';
export const carro = caminhao({
  L: 7.20, bico: 1.02, piso: 1.42, alto: 3.76, meia: 1.25, base: .34, eixo: [1.04, .93], cx: .62, leito: 1, pneu: { r: .522, aro: .292, larg: .285, vao: .05 },
  cab: { W: [[.3, 1.20], [.9, 1.245], [2.1, 1.25], [2.9, 1.20], [3.75, 1.06]], frente: [[.3, .92], [.55, 1.01], [1.3, 1.01], [2.0, .955], [2.95, .74], [3.35, .50], [3.75, .12]], teto: [[-1.3, 3.70], [-.4, 3.75], [.2, 3.70], [.7, 3.50]], costas: -1.22, r: { q: .34, t: .30, c: .26, f2: .06 } },
  brisa: [[0, 1.96], [.70, 1.98], [1.10, 2.06], [1.03, 2.86], [.60, 2.95], [0, 2.97]], janela: [[.66, 1.98], [.62, 2.30], [.46, 2.84], [-.22, 2.88], [-.24, 2.06], [.25, 2.02]], porta: [[.80, 1.24], [.80, 1.95], [.70, 2.38], [.52, 2.96], [-.28, 2.98], [-.33, 2.0], [-.33, 1.24]], puxa: 1.72,
  grades: [{ P: [[0, 1.20], [.66, 1.20], [.78, 1.78], [0, 1.80]], barras: 4, diag: 'cromo', prof: .05, larg: .030, matB: 'plastico' }, { P: [[0, .62], [.62, .62], [.66, .98], [0, .98]], barras: 3, prof: .05, matB: 'plastico' }],
  farois: [{ P: [[.74, .98], [.80, 1.16], [1.12, 1.42], [1.16, 1.30], [1.12, .98]], liso: 1, fundo: 'verniz', conchas: [[.86, 1.07, .062], [1.02, 1.10, .062]] }],
  degraus: [[.30, .74, .44, .72], [.30, .74, .82, 1.10]], zonas: [[(x, y) => y - .60, 'plastico'], [(x, y, z) => z < .5 ? 1 : Math.max(Math.abs(y - 1.875) - .045, x - .86), 'plastico']], riscos: [{ P: [[0, 1.10], [.80, 1.10], [.92, 1.92], [0, 1.94]] }],
  espelho: { c: [1.46, 2.42, .70], w: .10, h: .23, f: .06, h2: .10, bracos: [[2.68, .60], [2.02, .74]] }, teto: { sol: [2.94, .16, .10], luzes: 0, defletor: 0 }, nomes: [['FH', .24, 1.70, .055], ['540', .44, 1.70, .055]], placaZ: .035, emb: [1.50, .11],
  chassi: { y: 1.00, frente: 1.37, tras: [3.20, 4.57], h: .13, lama: 1, choque: 0, luzY: .80, lados: [['tanque', 1, .55, .62, .33], ['tanque', -1, .72, .42, .33], ['caixa', -1, -.05, .22, .26]] }, placa: .80,
  carga: { tipo: 'cavalo' },
});
