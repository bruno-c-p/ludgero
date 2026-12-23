// S10 De Luxe 2.2 cabine simples, 1995 a 1997: quatro cilindros a gasolina de 106 cv, tração traseira e caçamba. Anda como carro de passeio, leve de direção e boa de estrada; em troca falta motor quando carrega ou sobe, e vazia a traseira escapa na terra
export const CORES = { verde: 0x0e4a4c, vinho: 0x5c0f22, preto: 0x121315, prata: 0xa6a9ac, branco: 0xe8e7e2, vermelho: 0x9a1417, azul: 0x1f3a63, bege: 0xa89b80 };
const senta = x => ({ em: [x, 0, -.045], quadril: .670, costas: .28, curva: .33, pe: [.10, .515, .70, .35] });
export default { ficha: { nome: 'S10 2.2', jeito: { peso: .57, mola: 47, amort: 4.2, curso: .135, mergulho: 1.30, rola: 1.25, treme: .72, cg: .66, freio: .82, volante: .86, inercia: 1.12, tras: .95, solta: .74, vao: .20, piso: 1.18, resiste: 1.8, morro: .10, marchas: [4.68, 2.55, 1.48, 1, .80], torque: [.78, .95, 1, .92, .72], folga: 1.05, cambio: .26 },
  L: 4.80, w: .860, wb: 2.752, zf: 1.378, eixo: [.722, .715], r: .346, tw: .225, y0: .40, h: 1.65, hx: .865, v: 48, acc: 2.95, grip: .90, m: 1480, terra: .92, gl: [-.44, 1.02], sg: [-.42, .36], cacamba: { x: .735, z0: -2.340, z1: -.560, y: .724, borda: 1.150, roda: [.565, .905, -1.780, -.960], cabine: .38, capo: 1.10 },
  farol: [.540, 2.10, .845], lanterna: [.81, -2.33, 1.01], idade: .35, cols: Object.values(CORES), metal: ['verde', 'vinho', 'prata', 'azul', 'bege'].map(k => CORES[k]) },
  lugares: [{ ...senta(.355), volante: [.355, 1.030, .500, .192] }, senta(-.355)], rua: .08, codigo: 'S10', letra: 'S',
  // quatro cilindros a gasolina com escape comprido: ronco cheio, meio rouco, que cresce no giro
  motor: { cil: 4, amp: [1, .95, .99, .93], desl: [0, .003, -.002, .004], cano: [7.6, 8.8], larg: .095, corte: [520, 1650, .24], tique: [.045, 2300], sopro: .06, ronco: [82, 6.8], bico: [410, 4.2], rasga: .84 }, giro: [780, 5800, .78],
  mostrador: { fundo: '#0d0e10', tinta: '#eceae2', luz: 0x7fc4a0, pont: 0xe8541e, fonte: '700 %px Arial,sans-serif' } };
