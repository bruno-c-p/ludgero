// MB Accelo 1117: o leve mais novo: freio bom e motor cheio embaixo. O modelo está em pipeline/frota/accelo.js, de onde saem as medidas
export const CORES = { branco: 0xe8e8e4, vermelho: 0x9c1c1c, prata: 0xa7abad, azul: 0x1f3f73 };
const senta = x => ({ em: [x, 0, 2.285], quadril: 1.465, costas: .22, curva: .32, pe: [.10, .965, 2.825, .35] });
export default { ficha: { nome: 'MB Accelo 1117', jeito: { peso: .52, mola: 38, amort: 3.4, curso: .13, mergulho: 1.35, rola: 1.35, treme: 1.15, cg: .80, freio: .74, volante: .70, inercia: 1.20, tras: .97, solta: .80, vao: .22, piso: 1.05, resiste: 2.6, morro: .40, marchas: [5.4, 2.9, 1.75, 1.18, .82], torque: [1, 1, .94, .80, .55], folga: 1.05, cambio: .34 },
  L: 6.95, w: 1.12, wb: 3.9, zf: 2.295, eixo: [.9, .81], r: .398, tw: .23, y0: .57, h: 3.21, teto: 2.46, hx: 1.12, v: 31, acc: 2.25, grip: .82, m: 4300, terra: .85, gl: [1.735, 3.525], sg: [2.095, 2.895],
  idade: .15, cols: Object.values(CORES), metal: [CORES.prata] },
  caminhao: 1, lugares: [{ ...senta(.49), volante: [.49, 1.835, 2.665, .225] }, senta(-.49)], rua: .08, codigo: 'ACCELO', letra: 'A',
  motor: { cil: 4, amp: [1, .93, .98, .90], desl: [0, .006, -.004, .006], cano: [8.0, 9.2], larg: .08, corte: [560, 1400, .34], tique: [.18, 1800], sopro: .10, ronco: [60, 6.6], bico: [300, 3.8], rasga: 1.2 }, giro: [700, 3000, .82],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0xcfe0ff, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
