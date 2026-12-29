import { Mundo, carrega, fonte, constante, relata, PROTO } from './mundo.mjs';
const { Sala, leVivo, leCarro, lePessoa } = await carrega(), fresh = () => new Mundo(Sala, 3, true), hello = (m, n, extra) => { m.manda(n, { t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0, ...extra }); return m; };
const message = (m, n, t) => m.saida.filter(q => q[0] === n).map(q => JSON.parse(q[1])).findLast(q => q.t === t);

const hour = message(hello(fresh(), 0, { h: -5 }), 0, 'ola').h;
const a = fresh(); hello(a, 0); hello(a, 1, { n: 'a'.repeat(15) + '\u{1F600}' }); const name = message(a, 0, 'chega').n;
const k = fresh(); hello(k, 0, { k: 'segredo-0' }); hello(k, 1, { k: 'segredo-1' }); k.manda(0, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'walk', 0, 0, 0, 0, 0], c: [] }); hello(k, 2); const leaks = k.saida.some(q => q[1].includes('segredo'));
const fits = constante('MAX_CARROS') > constante('MAX_JOGADORES');
const { FROTA } = await import('../../game/js/frota/catalogo.js'), free = !['p', 'v'].some(n => Object.hasOwn(FROTA, n));
// largest possible attachment: Cloudflare accepts up to 2048 bytes under the old limit and 16384 under today's
const num = -9999.123456789012, attachment = JSON.stringify({ i: 6, n: '\u{1F600}'.repeat(8), a: 14, p: [num, num, num, num, 'swim', num, num, num, 'x'.repeat(24), 3, 'x'.repeat(24), num, num, num, num], k: 'é'.repeat(24), em: 1e13 }), bytes = Buffer.byteLength(attachment);
relata([
  ['S-HORA', hour >= 0 && hour < 24 ? 'PROVED' : 'LATENT', 'LATENT', `the room's hour stays between 0 and 24 (with h: -5 on joining, the room keeps ${hour})`],
  ['S-NOME', name.isWellFormed() ? 'PROVED' : 'REFUTED', 'REFUTED', `the relayed nickname is whole text (15 letters and an emoji become ${JSON.stringify(name)})`],
  ['S-CHAVE', leaks ? 'REFUTED' : 'TESTED', 'TESTED', "a player's return key never goes to another player"],
  ['S-DESPEJO', fits ? 'PROVED' : 'REFUTED', 'PROVED', 'with the room full of ordinary cars, there is always one without a driver to evict'],
  ['S-TIPOS', free ? 'PROVED' : 'REFUTED', 'PROVED', 'no vehicle is called p or v, which are person and cow'],
  ['S-ANEXO', bytes <= 2048 ? 'PROVED' : 'REFUTED', 'PROVED', `what is kept for each connection fits in the attachment (at most ${bytes} bytes)`],
]);
