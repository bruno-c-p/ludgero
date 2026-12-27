// Hyundai HR: o menor: manobra como carro e cabe na vaga, mas leva pouco. O modelo está em pipeline/frota/hr.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, prata: 0xa7abad, azul: 0x1f3f73, vermelho: 0x9c1c1c };
const senta = x => ({ em: [x, 0, 1.265], quadril: .995, costas: .22, curva: .32, pe: [.10, .745, 1.805, .35] });
export default { ficha: { nome: 'Hyundai HR', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 5.15, w: .9, wb: 2.64, zf: 1.495, eixo: [.74, .72], r: .335, tw: .195, y0: .37, h: 1.96, teto: 1.96, hx: .9, v: 34, acc: 2.35, grip: .82, m: 1850, terra: .85, gl: [.855, 2.505], sg: [1.075, 1.875], cacamba: { x: .82, z0: -2.5, z1: .56, y: .85, borda: 1.24, roda: [9, 0, 0, 0], cabine: 2.325, capo: 1.18 },
  idade: .3, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.37), volante: [.37, 1.35, 1.665, .195] }, senta(-.37)], rua: .11, codigo: 'HYUNDAIHR', letra: 'H',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
