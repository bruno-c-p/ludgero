// MB L-1113: seis cilindros aspirado de 130 cv: não corre, mas não para nunca. Direção pesada e freio comprido. O modelo está em pipeline/frota/l1113.js, de onde saem as medidas
export const CORES = { azul: 0x1f3f73, vermelho: 0x9c1c1c, verde: 0x24563a, bege: 0xc9b88e, azulC: 0x4d86a8, amarelo: 0xd8a21a };
const senta = x => ({ em: [x, 0, 1.76], quadril: 1.605, costas: .22, curva: .32, pe: [.10, 1.105, 2.3, .35] });
export default { ficha: { nome: 'MB L-1113', jeito: { peso: .50, mola: 30, amort: 3.0, curso: .15, mergulho: 1.40, rola: 1.45, treme: 1.35, cg: .95, freio: .62, volante: .52, inercia: 1.20, tras: 1, solta: .82, vao: .28, piso: 1.20, resiste: 3.4, morro: .60, marchas: [6.2, 3.4, 2.1, 1.40, 1], torque: [1, 1, .95, .82, .58], folga: 1.05, cambio: .48 },
  L: 7.7, w: 1.22, wb: 4.83, zf: 2.9, eixo: [.92, .84], r: .505, tw: .235, y0: .69, h: 2.52, teto: 2.52, hx: 1.22, v: 25, acc: 1.45, grip: .76, m: 5200, terra: .85, gl: [1.27, 2.97], sg: [1.57, 2.37], cacamba: { x: 1.14, z0: -3.78, z1: 1.12, y: 1.19, borda: 1.8, roda: [9, 0, 0, 0], cabine: 2.62, capo: 1.75 },
  idade: .75, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.46), volante: [.46, 1.99, 2.17, .225] }, senta(-.46)], rua: .1, codigo: 'MB1113', letra: 'M',
  motor: { cil: 6, amp: [1, .94, .98, .91, .97, .93], desl: [0, .005, -.004, .006, -.003, .004], cano: [6.6, 7.8], larg: .08, corte: [470, 1250, .36], tique: [.20, 1700], sopro: .05, ronco: [52, 7.2], bico: [260, 4], rasga: 1.35 }, giro: [600, 2600, .88],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
