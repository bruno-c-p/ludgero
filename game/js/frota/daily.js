// Iveco Daily: motor de 150 cv e jeito de furgão: o mais rápido dos leves. O modelo está em pipeline/frota/daily.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, prata: 0xa7abad, vermelho: 0x9c1c1c, azul: 0x1f3f73 };
const senta = x => ({ em: [x, 0, 1.36], quadril: 1.115, costas: .22, curva: .32, pe: [.10, .825, 1.9, .35] });
export default { ficha: { nome: 'Iveco Daily', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 6.1, w: 1.04, wb: 3.75, zf: 2.03, eixo: [.86, .77], r: .345, tw: .2, y0: .41, h: 2.85, teto: 2.24, hx: 1.04, v: 35, acc: 2.6, grip: .82, m: 2900, terra: .85, gl: [.87, 2.6], sg: [1.17, 1.97],
  idade: .2, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.44), volante: [.44, 1.49, 1.77, .205] }, senta(-.44)], rua: .08, codigo: 'DAILY', letra: 'I',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
