// MB L-1620: 211 cv e truque: carrega muito e sobe bem; balança com o gado. O modelo está em pipeline/frota/l1620.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, azul: 0x1f3f73, vermelho: 0x9c1c1c, verde: 0x24563a, prata: 0xa7abad };
const senta = x => ({ em: [x, 0, 2.78], quadril: 1.665, costas: .22, curva: .32, pe: [.10, 1.165, 3.32, .35] });
export default { ficha: { nome: 'MB L-1620', jeito: { peso: .46, mola: 28, amort: 3.0, curso: .14, mergulho: 1.25, rola: 1.45, treme: 1.15, cg: 1.0, freio: .66, volante: .52, inercia: 1.15, tras: 1.04, solta: .85, vao: .28, piso: 1.15, resiste: 4.2, morro: .65, marchas: [6.6, 3.9, 2.5, 1.65, 1.20, .85], torque: [1, 1, .95, .82, .55], folga: 1.04, cambio: .46 },
  L: 9.9, w: 1.24, wb: 5.4, zf: 3.97, eixo: [.99, .91], eixo3: 1.24, r: .505, tw: .265, y0: .75, h: 3.13, teto: 2.68, hx: 1.24, v: 28, acc: 1.75, grip: .78, m: 7600, terra: .85, gl: [2.23, 3.99], sg: [2.59, 3.39],
  idade: .5, cols: Object.values(CORES), metal: [CORES.azul] },
  caminhao: 1, lugares: [{ ...senta(.5), volante: [.5, 2.035, 3.16, .225] }, senta(-.5)], rua: .08, codigo: 'MB1620', letra: 'M',
  motor: { cil: 6, amp: [1, .95, .98, .93, .97, .94], desl: [0, .004, -.003, .005, -.003, .003], cano: [6.0, 7.2], larg: .085, corte: [430, 1150, .36], tique: [.16, 1500], sopro: .20, ronco: [46, 7.6], bico: [240, 4], rasga: 1.2 }, giro: [580, 2300, .90],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
