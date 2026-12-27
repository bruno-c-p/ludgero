// VW Constellation 24.280: 275 cv e muita força embaixo: feito para parar e arrancar o dia todo. O modelo está em pipeline/frota/constel.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, azul: 0x1f3f73, vermelho: 0x9c1c1c, prata: 0xa7abad, amarelo: 0xd8a21a };
const senta = x => ({ em: [x, 0, 3.33], quadril: 1.765, costas: .22, curva: .32, pe: [.10, 1.265, 3.87, .35] });
export default { ficha: { nome: 'VW Constellation 24.280', jeito: { peso: .46, mola: 28, amort: 3.0, curso: .14, mergulho: 1.25, rola: 1.45, treme: 1.15, cg: 1.0, freio: .66, volante: .52, inercia: 1.15, tras: 1.04, solta: .85, vao: .28, piso: 1.15, resiste: 4.2, morro: .65, marchas: [6.6, 3.9, 2.5, 1.65, 1.20, .85], torque: [1, 1, .95, .82, .55], folga: 1.04, cambio: .46 },
  L: 9, w: 1.22, wb: 4.7, zf: 3.14, eixo: [1.02, .92], eixo3: 1.24, r: .505, tw: .275, y0: .75, h: 3.21, teto: 2.96, hx: 1.22, v: 29, acc: 1.85, grip: .78, m: 9200, terra: .85, gl: [2.64, 4.57], sg: [3.14, 3.94],
  idade: .3, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.57), volante: [.57, 2.135, 3.71, .225] }, senta(-.57)], rua: .1, codigo: 'CONSTEL', letra: 'V',
  motor: { cil: 6, amp: [1, .95, .98, .93, .97, .94], desl: [0, .004, -.003, .005, -.003, .003], cano: [6.0, 7.2], larg: .085, corte: [430, 1150, .36], tique: [.16, 1500], sopro: .20, ronco: [46, 7.6], bico: [240, 4], rasga: 1.2 }, giro: [580, 2300, .90],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
