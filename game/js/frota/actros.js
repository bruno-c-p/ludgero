// MB Actros 2651: 510 cv: sem a carreta arranca forte e pula de traseira. O modelo está em pipeline/frota/actros.js, de onde saem as medidas
export const CORES = { prata: 0xa7abad, branco: 0xe8e8e4, vermelho: 0x9c1c1c, azul: 0x1f3f73, preto: 0x17181a };
const senta = x => ({ em: [x, 0, 2.42], quadril: 1.965, costas: .22, curva: .32, pe: [.10, 1.465, 2.96, .35] });
export default { ficha: { nome: 'MB Actros 2651', jeito: { peso: .56, mola: 30, amort: 3.2, curso: .14, mergulho: 1.35, rola: 1.40, treme: 1.05, cg: 1.0, freio: .74, volante: .56, inercia: 1.15, tras: 1.02, solta: .82, vao: .26, piso: 1.05, resiste: 4.6, morro: .70, marchas: [6.4, 3.8, 2.4, 1.60, 1.15, .82], torque: [1, 1, .96, .84, .55], turbo: { ganho: .18, atraso: .9 }, folga: 1.04, cambio: .38 },
  L: 7.1, w: 1.25, wb: 3.25, zf: 2.11, eixo: [1.04, .93], eixo3: 1.35, r: .522, tw: .285, y0: .75, h: 3.8, teto: 3.80, hx: 1.25, v: 34, acc: 2.75, grip: .8, m: 9300, terra: .85, gl: [1.29, 3.66], sg: [2.23, 3.03],
  idade: .12, cols: Object.values(CORES), metal: [CORES.prata, CORES.azul] },
  caminhao: 1, lugares: [{ ...senta(.62), volante: [.62, 2.335, 2.8, .225] }, senta(-.62)], rua: .06, codigo: 'ACTROS', letra: 'A',
  motor: { cil: 6, amp: [1, .95, .98, .94, .97, .95], desl: [0, .004, -.003, .004, -.002, .003], cano: [5.2, 6.4], larg: .09, corte: [380, 1050, .38], tique: [.14, 1350], sopro: .30, ronco: [40, 8.2], bico: [210, 4.2], rasga: 1.15 }, giro: [540, 2100, .95],
  mostrador: { fundo: '#0f1011', tinta: '#e9e8e0', luz: 0xcfe0ff, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
