// Ford F-4000: picape crescida: a mais ligeira das antigas, solta a traseira vazia. O modelo está em pipeline/frota/f4000.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, azul: 0x1f3f73, prata: 0xa7abad, verde: 0x24563a, bege: 0xc9b88e };
const senta = x => ({ em: [x, 0, 1.07], quadril: 1.195, costas: .22, curva: .32, pe: [.10, .965, 1.61, .35] });
export default { ficha: { nome: 'Ford F-4000', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 6.4, w: 1.12, wb: 4, zf: 2.34, eixo: [.86, .78], r: .392, tw: .21, y0: .59, h: 2.14, teto: 2.14, hx: 1.12, v: 30, acc: 2.35, grip: .82, m: 2900, terra: .85, gl: [.7, 2.28], sg: [.88, 1.68], cacamba: { x: 1.04, z0: -3.12, z1: .54, y: 1.07, borda: 1.56, roda: [9, 0, 0, 0], cabine: 1.93, capo: 1.36 },
  idade: .45, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.42), volante: [.42, 1.49, 1.45, .21] }, senta(-.42)], rua: .1, codigo: 'F4000', letra: 'F',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
