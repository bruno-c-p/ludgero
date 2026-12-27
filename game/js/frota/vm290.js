// Volvo VM 290: 290 cv, câmbio que troca sozinho; o líquido balança no tanque. O modelo está em pipeline/frota/vm290.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, azul: 0x1f3f73, prata: 0xa7abad };
const senta = x => ({ em: [x, 0, 3.63], quadril: 1.725, costas: .22, curva: .32, pe: [.10, 1.225, 4.17, .35] });
export default { ficha: { nome: 'Volvo VM 290', jeito: { peso: .46, mola: 28, amort: 3.0, curso: .14, mergulho: 1.25, rola: 1.45, treme: 1.15, cg: 1.0, freio: .66, volante: .52, inercia: 1.15, tras: 1.04, solta: .85, vao: .28, piso: 1.15, resiste: 4.2, morro: .65, marchas: [6.6, 3.9, 2.5, 1.65, 1.20, .85], torque: [1, 1, .95, .82, .55], folga: 1.04, cambio: .46 },
  L: 9.6, w: 1.2, wb: 5.15, zf: 3.44, eixo: [1, .92], eixo3: 1.24, r: .505, tw: .275, y0: .75, h: 2.9, teto: 2.90, hx: 1.2, v: 30, acc: 1.85, grip: .78, m: 8700, terra: .85, gl: [2.74, 4.87], sg: [3.44, 4.24],
  idade: .15, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.56), volante: [.56, 2.095, 4.01, .225] }, senta(-.56)], rua: .08, codigo: 'VM290', letra: 'V',
  motor: { cil: 6, amp: [1, .95, .98, .93, .97, .94], desl: [0, .004, -.003, .005, -.003, .003], cano: [6.0, 7.2], larg: .085, corte: [430, 1150, .36], tique: [.16, 1500], sopro: .20, ronco: [46, 7.6], bico: [240, 4], rasga: 1.2 }, giro: [580, 2300, .90],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
