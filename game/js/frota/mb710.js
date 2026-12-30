export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, azul: 0x1f3f73, prata: 0xa7abad };
const senta = x => ({ em: [x, 0, 2.01], quadril: 1.405, costas: .22, curva: .32, pe: [.10, .905, 2.55, .35] });
export default { ficha: { nome: 'MB 710', traffic: { a: 1.776, cg: .8, freio: .74 }, jeito: { peso: .43, mola: 36, amort: 3.3, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: 1, freio: .66, volante: .64, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 6.6, w: 1.1, wb: 3.7, zf: 2.28, eixo: [.89, .8], r: .398, tw: .21, y0: .55, h: 3.09, teto: 2.34, hx: 1.1, v: 29, acc: 2, grip: .82, m: 3600, load: 1900, terra: .85, gl: [1.52, 3.25], sg: [1.82, 2.62],
  idade: .45, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.47), volante: [.47, 1.775, 2.39, .21] }, senta(-.47)], rua: .09, letra: 'M',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
