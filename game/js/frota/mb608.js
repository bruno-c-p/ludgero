// MB L 608 D: 85 cv para tudo: leve e fácil de manobrar, lenta em subida. O modelo está em pipeline/frota/mb608.js, de onde saem as medidas
export const CORES = { azul: 0x1f3f73, creme: 0xd9d0b4, verde: 0x24563a, vermelho: 0x9c1c1c, branco: 0xe8e8e4, azulC: 0x4d86a8 };
const senta = x => ({ em: [x, 0, 1.6], quadril: 1.345, costas: .22, curva: .32, pe: [.10, .845, 2.14, .35] });
export default { ficha: { nome: 'MB L 608 D', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 5.9, w: 1.08, wb: 3.5, zf: 2.07, eixo: [.86, .76], r: .392, tw: .19, y0: .51, h: 2.26, teto: 2.26, hx: 1.08, v: 26, acc: 1.75, grip: .82, m: 3000, terra: .85, gl: [1.13, 2.84], sg: [1.41, 2.21], cacamba: { x: 1, z0: -2.88, z1: .94, y: 1.416, borda: 1.46, roda: [9, 0, 0, 0], cabine: 2.66, capo: 1.5 },
  idade: .75, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.44), volante: [.44, 1.715, 1.98, .21] }, senta(-.44)], rua: .08, codigo: 'MB608', letra: 'M',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
