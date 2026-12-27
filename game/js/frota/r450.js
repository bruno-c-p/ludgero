// Scania R 450: 450 cv e curva firme: o mais assentado dos pesados. O modelo está em pipeline/frota/r450.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, azul: 0x1f3f73, prata: 0xa7abad, preto: 0x17181a, laranja: 0xc4561a };
const senta = x => ({ em: [x, 0, 2.32], quadril: 1.945, costas: .22, curva: .32, pe: [.10, 1.445, 2.86, .35] });
export default { ficha: { nome: 'Scania R 450', jeito: { peso: .56, mola: 30, amort: 3.2, curso: .14, mergulho: 1.35, rola: 1.40, treme: 1.05, cg: 1.0, freio: .74, volante: .56, inercia: 1.15, tras: 1.02, solta: .82, vao: .26, piso: 1.05, resiste: 4.6, morro: .70, marchas: [6.4, 3.8, 2.4, 1.60, 1.15, .82], torque: [1, 1, .96, .84, .55], turbo: { ganho: .18, atraso: .9 }, folga: 1.04, cambio: .38 },
  L: 6.9, w: 1.25, wb: 3.2, zf: 1.99, eixo: [1.04, .93], eixo3: 1.26, r: .522, tw: .285, y0: .75, h: 3.72, teto: 3.72, hx: 1.25, v: 34, acc: 2.6, grip: .8, m: 8300, terra: .85, gl: [1.21, 3.56], sg: [2.13, 2.93],
  idade: .12, cols: Object.values(CORES), metal: [CORES.prata, CORES.azul] },
  caminhao: 1, lugares: [{ ...senta(.62), volante: [.62, 2.315, 2.7, .225] }, senta(-.62)], rua: .07, codigo: 'R450', letra: 'S',
  motor: { cil: 6, amp: [1, .95, .98, .94, .97, .95], desl: [0, .004, -.003, .004, -.002, .003], cano: [5.2, 6.4], larg: .09, corte: [380, 1050, .38], tique: [.14, 1350], sopro: .30, ronco: [40, 8.2], bico: [210, 4.2], rasga: 1.15 }, giro: [540, 2100, .95],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0xcfe0ff, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
