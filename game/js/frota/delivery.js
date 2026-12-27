// VW Delivery 11.180: o mais vendido de 2026: 175 cv e curva fechada. O modelo está em pipeline/frota/delivery.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, prata: 0xa7abad, azul: 0x1f3f73, amarelo: 0xd8a21a };
const senta = x => ({ em: [x, 0, 2.61], quadril: 1.465, costas: .22, curva: .32, pe: [.10, .965, 3.15, .35] });
export default { ficha: { nome: 'VW Delivery 11.180', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 7.6, w: 1.12, wb: 4, zf: 2.54, eixo: [.89, .838], r: .398, tw: .235, y0: .55, h: 2.45, teto: 2.45, hx: 1.12, v: 32, acc: 2.35, grip: .82, m: 4500, terra: .85, gl: [2.08, 3.85], sg: [2.42, 3.22], cacamba: { x: 1.06, z0: -3.72, z1: 1.82, y: 1.02, borda: 1.07, roda: [9, 0, 0, 0], cabine: 3.67, capo: 1.58 },
  idade: .12, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.48), volante: [.48, 1.835, 2.99, .225] }, senta(-.48)], rua: .11, codigo: 'DELIVERY', letra: 'V',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0xcfe0ff, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
