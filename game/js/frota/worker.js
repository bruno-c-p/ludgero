// VW Worker 26.220: traçado 6x4 de obra: sobe barranco carregado, lento no asfalto. O modelo está em pipeline/frota/worker.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, amarelo: 0xd8a21a, azul: 0x1f3f73, vermelho: 0x9c1c1c, verde: 0x24563a };
const senta = x => ({ em: [x, 0, 2.76], quadril: 1.705, costas: .22, curva: .32, pe: [.10, 1.205, 3.3, .35] });
export default { ficha: { nome: 'VW Worker 26.220', jeito: { peso: .46, mola: 28, amort: 3.0, curso: .14, mergulho: 1.25, rola: 1.45, treme: 1.15, cg: 1.0, freio: .66, volante: .52, inercia: 1.15, tras: 1.04, solta: .85, vao: .28, piso: 1.15, resiste: 4.2, morro: .65, marchas: [6.6, 3.9, 2.5, 1.65, 1.20, .85], torque: [1, 1, .95, .82, .55], folga: 1.04, cambio: .46 },
  L: 7.7, w: 1.24, wb: 4.2, zf: 2.49, eixo: [1, .92], eixo3: 1.35, r: .522, tw: .275, y0: .77, h: 2.62, teto: 2.62, hx: 1.24, v: 26, acc: 1.75, grip: .78, m: 8800, terra: .85, gl: [2.15, 4], sg: [2.57, 3.37],
  idade: .5, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.54), volante: [.54, 2.075, 3.14, .225] }, senta(-.54)], rua: .09, codigo: 'WORKER', letra: 'V',
  motor: { cil: 6, amp: [1, .95, .98, .93, .97, .94], desl: [0, .004, -.003, .005, -.003, .003], cano: [6.0, 7.2], larg: .085, corte: [430, 1150, .36], tique: [.16, 1500], sopro: .20, ronco: [46, 7.6], bico: [240, 4], rasga: 1.2 }, giro: [580, 2300, .90],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
