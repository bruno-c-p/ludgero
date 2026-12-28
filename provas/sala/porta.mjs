// O que entra pela porta: a sala aceita só o que o jogo sabe usar? Cada caso é um recado escrito para quebrar uma suposição, na sala de verdade.
import { Mundo, carrega, fonte, constante, relata } from './mundo.mjs';
const { Sala, leVivo, leCarro, lePessoa } = await carrega(), novo = () => new Mundo(Sala, 3, true), oi = (m, n, mais) => { m.manda(n, { t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0, ...mais }); return m; };
const recado = (m, n, t) => m.saida.filter(q => q[0] === n).map(q => JSON.parse(q[1])).findLast(q => q.t === t);

// hora: 'm' recusa hora negativa, 'oi' não
const hora = recado(oi(novo(), 0, { h: -5 }), 0, 'ola').h;
// apelido cortado no meio de um emoji
const a = novo(); oi(a, 0); oi(a, 1, { n: 'a'.repeat(15) + '\u{1F600}' }); const nome = recado(a, 0, 'chega').n;
// a chave que deixa voltar no lugar de alguém não pode vazar para os outros
const k = novo(); oi(k, 0, { k: 'segredo-0' }); oi(k, 1, { k: 'segredo-1' }); k.manda(0, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'walk', 0, 0, 0, 0, 0], c: [] }); oi(k, 2); const vaza = k.saida.some(q => q[1].includes('segredo'));
// cheia, a sala joga fora o carro mais velho sem motorista; os 6 volantes nunca ocupam tudo
const cabe = constante('MAX_CARROS') > constante('MAX_JOGADORES');
// 'p' e 'v' querem dizer pessoa e vaca: nenhum veículo pode ter esse nome
const { FROTA } = await import('../../game/js/frota/catalogo.js'), livre = !['p', 'v'].some(n => Object.hasOwn(FROTA, n));
// maior anexo possível: a Cloudflare aceita até 2048 bytes no limite antigo e 16384 no de hoje
const num = -9999.123456789012, anexo = JSON.stringify({ i: 6, n: '\u{1F600}'.repeat(8), a: 14, p: [num, num, num, num, 'swim', num, num, num, 'x'.repeat(24), 3, 'x'.repeat(24), num, num, num, num], k: 'é'.repeat(24), em: 1e13 }), bytes = Buffer.byteLength(anexo);
relata([
  ['S-HORA', hora >= 0 && hora < 24 ? 'PROVED' : 'LATENT', 'LATENT', `a hora da sala fica entre 0 e 24 (com h: -5 na entrada, a sala guarda ${hora})`],
  ['S-NOME', nome.isWellFormed() ? 'PROVED' : 'REFUTED', 'REFUTED', `o apelido repassado é um texto inteiro (15 letras e um emoji viram ${JSON.stringify(nome)})`],
  ['S-CHAVE', vaza ? 'REFUTED' : 'TESTED', 'TESTED', 'a chave de volta de um jogador nunca vai para outro'],
  ['S-DESPEJO', cabe ? 'PROVED' : 'REFUTED', 'PROVED', 'com a sala cheia de carros comuns, sempre há um sem motorista para sair'],
  ['S-TIPOS', livre ? 'PROVED' : 'REFUTED', 'PROVED', 'nenhum veículo se chama p ou v, que são pessoa e vaca'],
  ['S-ANEXO', bytes <= 2048 ? 'PROVED' : 'REFUTED', 'PROVED', `o que se guarda de cada conexão cabe no anexo (no máximo ${bytes} bytes)`],
]);
