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
const wanted = () => { if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); }, PATROL_FUSCA = 512 + 2, BLOCKED = -9000, CELL = .5, CELLS = 4096;
export function hideFromOfficers(street, [x, z], up = 0, yaw = 0, emptyStreet = true) {
  g.vai(...street, yaw, 15); if (emptyStreet) g.e.jogo_rua_vazia(g.j); wanted();
  for (let k = 0; !g.e.jogo_surge(g.j, PATROL_FUSCA); k++) { assert.ok(k < 600, 'the patrol car did not arrive: the case proves nothing'); g.passo(1 / 30); }
  for (let q = 0; q < 90 && officers().length < 2; q++) { wanted(); g.passo(1 / 30); }
  assert.equal(officers().length, 2, `the officers did not step out at ${street}: the case proves nothing`); wanted();
  g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z) + .1 + up, z);
}
const step = (a, b) => g.e.jogo_walk ? g.e.jogo_walk(g.j, a.x, a.y, a.z, b.x, b.z) : [.3, .9, 1.5].some(up => g.e.jogo_parede(g.j, a.x, a.y + up, a.z, b.x, a.y + up, b.z) < 1) ? BLOCKED : g.e.jogo_altura(g.j, b.x, b.z);
export const walksStraight = ([ax, az], [bx, bz]) => step({ x: ax, y: g.e.jogo_altura(g.j, ax, az), z: az }, { x: bx, z: bz }) > BLOCKED;
export function shortestWalk([ax, az], [bx, bz], reach = 1) {
  const left = n => Math.hypot(n.x - bx, n.z - bz), key = (i, k) => (i + CELLS / 2) * CELLS + k + CELLS / 2, best = new Map([[key(0, 0), 0]]), open = [{ x: ax, z: az, y: g.e.jogo_altura(g.j, ax, az), i: 0, k: 0, cost: 0 }];
  while (open.length) {
    let next = 0; for (let n = 1; n < open.length; n++) if (open[n].cost + left(open[n]) < open[next].cost + left(open[next])) next = n;
    const at = open.splice(next, 1)[0]; if (at.cost > best.get(key(at.i, at.k))) continue; if (left(at) < reach + CELL) return at.cost + Math.max(0, left(at) - reach); if (at.cost > 400) break;
    for (let di = -1; di <= 1; di++) for (let dk = -1; dk <= 1; dk++) {
      const i = at.i + di, k = at.k + dk, cost = at.cost + CELL * Math.hypot(di, dk); if (!di && !dk || cost >= (best.get(key(i, k)) ?? Infinity)) continue;
      const to = { x: ax + i * CELL, z: az + k * CELL, i, k, cost }; to.y = step(at, to); if (to.y > BLOCKED) { best.set(key(i, k), cost); open.push(to); }
    }
  }
  return Infinity;
}
