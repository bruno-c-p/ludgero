// Scania 111 S: o jacaré: 296 cv, motor na frente e muita distância para frear. O modelo está em pipeline/frota/sc111.js, de onde saem as medidas
export const CORES = { laranja: 0xc4561a, vermelho: 0x9c1c1c, azul: 0x1f3f73, branco: 0xe8e8e4, verde: 0x24563a };
const senta = x => ({ em: [x, 0, 2.51], quadril: 1.805, costas: .22, curva: .32, pe: [.10, 1.305, 3.05, .35] });
export default { ficha: { nome: 'Scania 111 S', jeito: { peso: .46, mola: 28, amort: 3.0, curso: .14, mergulho: 1.25, rola: 1.45, treme: 1.15, cg: 1.0, freio: .66, volante: .52, inercia: 1.15, tras: 1.04, solta: .85, vao: .28, piso: 1.15, resiste: 4.2, morro: .65, marchas: [6.6, 3.9, 2.5, 1.65, 1.20, .85], torque: [1, 1, .95, .82, .55], folga: 1.04, cambio: .46 },
  L: 9.8, w: 1.26, wb: 5.3, zf: 3.88, eixo: [.99, .91], eixo3: 1.26, r: .53, tw: .28, y0: .79, h: 2.94, teto: 2.76, hx: 1.26, v: 26, acc: 1.65, grip: .78, m: 8900, terra: .85, gl: [1.57, 3.72], sg: [2.32, 3.12],
  idade: .7, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.5), volante: [.5, 2.175, 2.89, .225] }, senta(-.5)], rua: .07, codigo: 'JACARE', letra: 'S',
  motor: { cil: 6, amp: [1, .95, .98, .93, .97, .94], desl: [0, .004, -.003, .005, -.003, .003], cano: [6.0, 7.2], larg: .085, corte: [430, 1150, .36], tique: [.16, 1500], sopro: .20, ronco: [46, 7.6], bico: [240, 4], rasga: 1.2 }, giro: [580, 2300, .90],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
