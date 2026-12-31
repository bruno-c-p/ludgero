import { GAME, PERSON } from '../../game/js/readouts.js';
import assert from 'node:assert/strict'; import { abreJogo, le } from './base.mjs';
export let g; export const V = (i, k) => g.e.jogo_veiculo(g.j, i, k), A = (i, k) => g.e.jogo_alguem(g.j, i, k), CAIDO = 4, CLIENTE = 8;
export const abre = options => { g = abreJogo(options); g.e.jogo_estado(g.j, 1); g.passo(); return g; };
export const noJogo = f => async c => { try { return await f(g || abre(), c); } catch (e) { if (e instanceof WebAssembly.RuntimeError) g = null; throw e; } };
export const anda = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { g.e.jogo_perdoa(g.j); g.passo(dt); } }, toca = k => { g.e.jogo_tecla(g.j, k, 1); g.e.jogo_tecla(g.j, k, 0); };
export const { roads } = JSON.parse(le('game/blood/mundo.json')), RUAS = roads.map(([classe, larg, , , ponte, nome, p]) => ({ classe, larg, ponte, nome, p })).filter(r => r.p?.length >= 4);
export const DO_CENTRO = RUAS.filter(r => !r.ponte && ['residential', 'secondary', 'tertiary', 'primary'].includes(r.classe) && Math.hypot(r.p[0], r.p[1]) < 900), PONTES = RUAS.filter(r => r.ponte);
export const naRua = (r, k, t) => { const i = k % (r.p.length / 2 - 1) * 2, [x0, z0, x1, z1] = r.p.slice(i, i + 4); return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, Math.atan2(x1 - x0, z1 - z0)]; };
export const lugar = s => naRua(s.um(DO_CENTRO), s.inteiro(0, 50), s.u());

export const LOJA = () => { if (!g.textos[13]) anda(20); return g.textos[13].split('\n').map(l => l.split('\t')).filter(l => l[2] === '2').map(l => [+l[0], +l[1]])[0]; };
export const pega = () => { if (g.n(GAME.deliveryActive)) return; g.vai(...LOJA()); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 200); anda(4); assert.ok(g.n(GAME.deliveryActive), 'não pegou o pedido: o caso não prova nada'); };

const people = () => Array.from({ length: g.n(GAME.personCount) }, (_, i) => i);
export const officers = () => people().filter(i => A(i, PERSON.activity) === 5 && !A(i, PERSON.simulatedBy)).map(i => ({ id: A(i, PERSON.id), x: A(i, PERSON.x), z: A(i, PERSON.z), speed: A(i, PERSON.speed) }));
const wanted = () => { if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); };
export function hideFromOfficers(street, [x, z], up = 0) {
  g.vai(...street, 0, 15);
  for (let q = 0; q < 2700 && officers().length < 2; q++) { g.e.jogo_perdoa(g.j); wanted(); g.passo(1 / 30); }
  assert.ok(officers().length, `no officer stepped out at ${street}: the case proves nothing`); wanted();
  g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z) + .1 + up, z);
}
