// D-20 Custom de Luxe, cabine simples, 1985 a 1992: motor 4.0 a diesel de 90 cv e 28 kgfm, tração traseira e caçamba de aço. Sobe morro carregada em qualquer marcha e não liga para buraco; em troca é lenta, demora a parar e, vazia, pula e solta a traseira
export const CORES = { branco: 0xe8e6de, bege: 0xb7a888, azul: 0x23406b, vermelho: 0x8f1a1a, prata: 0xa3a7a9, preto: 0x141517, verde: 0x2f4a3b, marrom: 0x4b3527 };
const senta = x => ({ em: [x, 0, .070], quadril: .805, costas: .26, curva: .34, pe: [.10, .625, .80, .35] });
export default { ficha: { nome: 'D-20 Custom', jeito: { peso: .56, mola: 40, amort: 3.5, curso: .15, mergulho: 1.45, rola: 1.40, treme: 1.15, cg: .72, freio: .72, volante: .70, inercia: 1.28, tras: .96, solta: .78, vao: .22, piso: 1.25, resiste: 2.2, morro: .45, marchas: [5.10, 2.65, 1.52, 1, .77], torque: [1, 1, .93, .78, .52], folga: 1.05, cambio: .32 },
  L: 4.82, w: .975, wb: 2.900, zf: 1.495, eixo: [.785, .765], r: .372, tw: .225, y0: .46, h: 1.83, hx: .975, v: 40, acc: 2.75, grip: .84, m: 1900, terra: .92, gl: [-.33, 1.05], sg: [-.31, .48], cacamba: { x: .830, z0: -2.225, z1: -.425, y: .744, borda: 1.235, roda: [.580, .950, -1.830, -.970], cabine: .50, capo: 1.24 },
  farol: [.670, 2.25, .93], lanterna: [.88, -2.27, .96], idade: .5, cols: Object.values(CORES), metal: ['azul', 'prata', 'verde', 'marrom'].map(k => CORES[k]) },
  lugares: [{ ...senta(.385), volante: [.385, 1.150, .600, .205] }, senta(-.385)], rua: .07, codigo: 'D20', letra: 'D',
  // quatro cilindros grandes a diesel: batida seca e grossa parado, ronco cavernoso e pouco giro
  motor: { cil: 4, amp: [1, .92, .98, .89], desl: [0, .006, -.004, .007], cano: [8.6, 9.8], larg: .075, corte: [620, 1500, .34], tique: [.17, 1900], sopro: .06, ronco: [66, 6.4], bico: [330, 3.8], rasga: 1.25 }, giro: [680, 3300, .80],
  mostrador: { fundo: '#101112', tinta: '#e9e8e0', luz: 0x9fc9a6, pont: 0xe8501c, fonte: '700 %px Arial,sans-serif' } };
