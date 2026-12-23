// Toyota Corolla XEi 1.8 (2006 a 2008), sedã: motor 1.8 de 16 válvulas na frente, tração dianteira. Modelo em pipeline/frota/corolla.js
export const CORES = { prata: 0xa9acad, preto: 0x15151a, cinza: 0x4a4e50, branco: 0xe8e7e0, verde: 0x4b554d, azul: 0x2a3b56, vermelho: 0x741a1c, champanhe: 0xb0a68e };
const ficha = { nome: 'Corolla XEi', L: 4.48, w: .87, wb: 2.60, zf: 1.300, eixo: [.740, .730], r: .307, tw: .195, y0: .21, h: 1.48, v: 53, acc: 3.8, grip: 1.03, m: 1170, dianteira: 1,
  // carro de levar gente: engole buraco e lombada sem sacudir e o motor puxa cheio em qualquer giro; em troca deita na curva, a direção é mole e a frente vai embora se forçar
  jeito: { peso: .52, mola: 50, amort: 5.4, curso: .110, mergulho: 1.12, rola: 1.18, treme: .55, cg: .50, freio: .98, volante: .88, inercia: 1.06, vao: .150, piso: 1.10, resiste: .84, marchas: [3.32, 1.90, 1.31, .97, .82], torque: [.92, 1.0, 1.03, .99, .90], folga: 1.15, cambio: .17 },
  gl: [-1.76, 1.16], sg: [-1.16, .30], hx: .87, idade: .20, farol: [.60, 2.00, .71], lanterna: [.58, -2.22, .84], cols: Object.values(CORES), metal: ['prata', 'preto', 'cinza', 'verde', 'azul', 'champanhe'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.09], quadril: .400, costas: .36, curva: .32, pe: [.10, .290, .62, .35] }), tras = x => ({ em: [x, 0, -.86], quadril: .405, costas: .44, curva: .70, pe: [.10, .290, -.40, 0] });
export default { ficha, lugares: [{ ...frente(.360), volante: [.360, .850, .415, .186] }, frente(-.360), tras(.33), tras(-.33)], rua: .10, codigo: 'COROLLA', letra: 'O',
  // 1.8 16V de corrente: marcha lenta que mal se ouve, zumbido grave e abafado, sem nada de esportivo
  motor: { cil: 4, amp: [1, .98, .99, .98], desl: [0, .002, -.001, .001], cano: [6.8, 7.1], larg: .16, corte: [270, 1050, .20], tique: [.020, 3600], sopro: .04, ronco: [66, 6], bico: [430, 2.8], rasga: .28 }, giro: [690, 6400, 1.0],
  mostrador: { fundo: '#0b0b0c', tinta: '#e9ecec', luz: 0xf0f2e8, pont: 0xe02a18, fonte: '600 %px Arial,sans-serif' } };
