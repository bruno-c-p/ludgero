// Scania 113 H: 360 cv com ronco grosso: o rei da estrada dos anos 90. O modelo está em pipeline/frota/sc113.js, de onde saem as medidas
export const CORES = { vermelho: 0x9c1c1c, branco: 0xe8e8e4, amarelo: 0xd8a21a, azul: 0x1f3f73, laranja: 0xc4561a, prata: 0xa7abad };
const senta = x => ({ em: [x, 0, 1.33], quadril: 1.825, costas: .22, curva: .32, pe: [.10, 1.325, 1.87, .35] });
export default { ficha: { nome: 'Scania 113 H', jeito: { peso: .56, mola: 30, amort: 3.2, curso: .14, mergulho: 1.35, rola: 1.40, treme: 1.05, cg: 1.0, freio: .74, volante: .56, inercia: 1.15, tras: 1.02, solta: .82, vao: .26, piso: 1.05, resiste: 4.6, morro: .70, marchas: [6.4, 3.8, 2.4, 1.60, 1.15, .82], torque: [1, 1, .96, .84, .55], turbo: { ganho: .18, atraso: .9 }, folga: 1.04, cambio: .38 },
  L: 7.6, w: 1.18, wb: 4.2, zf: 2.70, eixo: [1.03, .92], eixo3: 1.26, r: .522, tw: .285, y0: .75, h: 3.40, teto: 2.94, hx: 1.18, v: 32, acc: 2.4, grip: .8, m: 8200, terra: .85, gl: [.26, 2.54], sg: [1.14, 1.94],
  idade: .5, cols: Object.values(CORES) },
  caminhao: 1, lugares: [{ ...senta(.6), volante: [.6, 2.195, 1.71, .225] }, senta(-.6)], rua: .09, codigo: 'SC113', letra: 'S',
  motor: { cil: 6, amp: [1, .95, .98, .94, .97, .95], desl: [0, .004, -.003, .004, -.002, .003], cano: [5.2, 6.4], larg: .09, corte: [380, 1050, .38], tique: [.14, 1350], sopro: .30, ronco: [40, 8.2], bico: [210, 4.2], rasga: 1.15 }, giro: [540, 2100, .95],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0xcfe0ff, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
