import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreSala } from './base.mjs'; import { A, abre, anda, g, naRua, noJogo, RUAS, toca } from './cidade.mjs';

const FOGO = 11, MIRA = 12, PISTOLA = 20, CABECA = 0, TRONCO = 1, BRACO = 2, PERNA = 3, SOM = 22, COXA = 8, SEGUE = 4;
const DANO = { [CABECA]: 100, [TRONCO]: 55, [BRACO]: 30, [PERNA]: 40 };
const CALMAS = RUAS.filter(r => !r.ponte && r.p.length >= 4 && Math.hypot(r.p[0], r.p[1]) > 1500 && Math.hypot(r.p[2] - r.p[0], r.p[3] - r.p[1]) > 40); let vez = 0;
const fora = (r, t) => { const [x, z, yaw] = naRua(r, 0, t), l = r.larg / 2 + 5; return [x + Math.cos(yaw) * l, z - Math.sin(yaw) * l, yaw]; }; // longe dos carros, que derrubam quem atira
const livre = ([x0, z0, yaw], d) => [0, .4, .8, 1.2, 1.6].every(de => [-.6, 0, .6].every(lado => { const x = x0 + Math.cos(yaw) * lado, z = z0 - Math.sin(yaw) * lado; const em = q => [x + Math.sin(yaw) * q, g.e.jogo_altura(g.j, x + Math.sin(yaw) * q, z + Math.cos(yaw) * q) + 1.2, z + Math.cos(yaw) * q]; return g.e.jogo_parede(g.j, ...em(de), ...em(d)) === 1; })) && g.e.jogo_piso(g.j, x0, z0) !== 6;
function lugar() { for (let k = 0; k < 40; k++) { const l = fora(CALMAS[vez++ * 7 % CALMAS.length], .4); g.vai(...l, 15); if (livre(l, 12)) return l; } assert.fail('nenhum lugar livre'); }
const acha = id => { for (let i = 0; i < g.n(GAME.personCount); i++) if (A(i, PERSON.id) === id) return i; return -1; };
const membro = (i, n) => Array.from({ length: 8 }, (_, k) => g.e.jogo_regiao(g.j, i, n, k)), meio = m => [0, 1, 2].map(k => (m[k] + m[k + 3]) / 2);
const marca = () => g.relatos[4][32], ecos = () => { const d = g.relatos[0], de = 32 + d[20] * 20 + d[21] * 10; return Array.from({ length: d[22] }, (_, i) => d.slice(de + i * 5, de + i * 5 + 5)); };
function aponta([x, y, z]) {
  for (let q = 0; q < SEGUE; q++) {
    const d = g.relatos[0], v = [x - d[0], y - d[1], z - d[2]], volta = a => Math.atan2(Math.sin(a), Math.cos(a));
    g.e.jogo_olha(g.j, -volta(Math.atan2(v[0], v[2]) - Math.atan2(d[3], d[5])), -(Math.atan2(v[1], Math.hypot(v[0], v[2])) - Math.asin(d[4]))); anda(1, 1 / 60);
  }
}
function cena(pm = 0, d = 6) {
  lugar(); toca(PISTOLA); g.e.jogo_tecla(g.j, MIRA, 1); anda(60, 1 / 60);
  const id = g.e.jogo_alvo(g.j, d, pm); assert.ok(id, 'o alvo não apareceu'); anda(40, 1 / 60); return id;
}
function atira() {
  const sons = []; g.e.jogo_tecla(g.j, FOGO, 1); anda(1, 1 / 60); g.e.jogo_tecla(g.j, FOGO, 0); sons.push(...ecos()); anda(1, 1 / 60); sons.push(...ecos());
  assert.ok(sons.some(e => e[0] === 11), 'não atirou: o caso não prova nada'); return { sons, marca: marca(), som: sons.filter(e => e[0] === SOM).map(e => e[4]) };
}
const comAlvo = (pm, f, d) => noJogo(() => { if (!g) abre(); try { return f(cena(pm, d)); } finally { g.e.jogo_tecla(g.j, MIRA, 0); } });
const braco_na_frente = (i, n0, folga = 0) => { const [cx, cy, cz, dx, dy, dz] = g.relatos[0], longe = Math.hypot(...meio(membro(i, n0)).map((v, k) => v - [cx, cy, cz][k])); return [2, 3, 4, 5, 6, 7].some(n => { const m = membro(i, n); return [0, .25, .5, .75, 1].some(t => { const v = [0, 1, 2].map(k => m[k] + (m[k + 3] - m[k]) * t - [cx, cy, cz][k]), q = v[0] * dx + v[1] * dy + v[2] * dz; return Math.hypot(v[0] - dx * q, v[1] - dy * q, v[2] - dz * q) < m[6] + .03 && q < longe + folga; }); }); };
function mira(quem, n, passa) { // a pessoa mexe os braços: espera a hora em que nenhum cobre o alvo
  for (let q = 0; q < 60; q++) { for (let v = 0; v < 3; v++) { aponta(meio(membro(quem(), n))); passa?.(); } if (membro(quem(), n)[7] === BRACO || !braco_na_frente(quem(), n)) return; anda(6, 1 / 60); passa?.(); }
  assert.fail('sempre há um braço na frente');
}
function acerta(id, n) { mira(() => acha(id), n); const antes = A(acha(id), PERSON.health); return { antes, ...atira(), depois: A(acha(id), PERSON.health) }; }

for (const [nome, n, regiao, pm, sinal] of [
  ['cabeça', 0, CABECA, 0, 7], ['tronco', 1, TRONCO, 0, 1], ['coxa', COXA, PERNA, 0, 1], ['canela', COXA + 1, PERNA, 0, 1], ['braço', 2, BRACO, 0, 1],
  ['cabeça de policial', 0, CABECA, 1, 7], ['tronco de policial', 1, TRONCO, 1, 1], ['perna de policial', COXA, PERNA, 1, 1],
]) test(`tiro em ${nome} dá o dano da região e a marca certa`, comAlvo(pm, id => {
  assert.equal(membro(acha(id), n)[7], regiao); const r = acerta(id, n);
  assert.equal(r.antes, pm ? 90 : 60); assert.equal(r.antes - r.depois, DANO[regiao]); assert.equal(r.marca, sinal); assert.deepEqual(r.som, [sinal]);
}));

test('tiro no queixo é na cabeça, não no tronco', comAlvo(0, id => {
  for (let q = 0; q < 3; q++) { const [x, y, z, , , , r] = membro(acha(id), 0); aponta([x, y - r * .4, z]); }
  assert.equal(atira().marca, 7); assert.equal(A(acha(id), PERSON.health), 60 - DANO[CABECA]);
}));

test('o segundo tiro na perna, com a pessoa ainda zonza, derruba de vez, e a marca diz', comAlvo(0, id => { assert.equal(acerta(id, COXA).marca, 1); anda(8, 1 / 60); const r = acerta(id, COXA); assert.equal(r.marca, 5); assert.ok(r.depois <= 0); }));

test('tiro que passa rente não acerta nem marca: dos dois lados da cabeça e por cima dela', async () => { for (const [dl, dy] of [[.17, 0], [-.17, 0], [0, .2]]) await comAlvo(0, id => {
  let espera = 0;
  for (let q = 0; q < 3; q++) { const i = acha(id), [x, y, z] = meio(membro(i, 0)), yaw = A(i, PERSON.heading); aponta([x + Math.cos(yaw) * dl, y + dy, z - Math.sin(yaw) * dl]); if (q > 1 && braco_na_frente(i, 0, 1)) { anda(6, 1 / 60); q = -1; assert.ok(espera++ < 60, 'sempre há um braço no caminho'); } }
  const r = atira(); assert.equal(A(acha(id), PERSON.health), 60, `pegou a ${dl}, ${dy}`); assert.equal(r.marca, 0); assert.deepEqual(r.som, []);
})(); });

const IMPACTO = 14, PE = 10;
test('a bala vai até o chão ou a parede para onde a mira aponta', comAlvo(0, () => {
  g.e.jogo_olha(g.j, .6, 0); anda(20, 1 / 60); let provou = 0; // o alvo fica fora do caminho
  for (const longe of [8, 20, 45]) {
    const [, , , fx, , fz] = g.relatos[0], h = Math.hypot(fx, fz), x = g.n(GAME.cameraX) + fx / h * longe, z = g.n(GAME.cameraZ) + fz / h * longe;
    aponta([x, g.e.jogo_altura(g.j, x, z), z]); const [cx, cy, cz, dx, dy, dz] = g.relatos[0], bate = atira().sons.find(e => e[0] === IMPACTO && !e[4]); anda(20, 1 / 60); if (!bate) continue; provou++; // pegou num carro ou em alguém
    const v = [bate[1] - cx, bate[2] - cy, bate[3] - cz], k = v[0] * dx + v[1] * dy + v[2] * dz, fora = Math.hypot(v[0] - k * dx, v[1] - k * dy, v[2] - k * dz), acima = q => cy + dy * q - g.e.jogo_altura(g.j, cx + dx * q, cz + dz * q);
    const em = q => [cx + dx * q, cy + dy * q, cz + dz * q], solido = q => g.e.jogo_parede(g.j, ...em(q - 1.5), ...em(q + 1.5)) < 1; // olha só o ponto do meio
    assert.ok(fora < .01 * k, `a ${longe} m bateu ${fora.toFixed(2)} m fora do raio`); assert.ok(solido(k), `a ${longe} m a bala parou no ar, a ${acima(k).toFixed(2)} m do chão`); assert.ok(acima(k - 1) > -.28, `a ${longe} m a bala entrou no chão`);
  }
  assert.ok(provou, 'não bateu em nada: o caso não prova nada');
}));

test('tiro no pé acerta, com o chão logo atrás', comAlvo(0, id => { const r = acerta(id, PE); assert.equal(r.antes - r.depois, DANO[PERNA]); assert.equal(r.marca, 1); }, 12));

test('alvo no limite do alcance é acertado, e passado o limite não', async () => {
  const retas = RUAS.filter(r => !r.ponte && Math.hypot(r.p[0], r.p[1]) > 1500 && Math.hypot(r.p[2] - r.p[0], r.p[3] - r.p[1]) > 170); let provou = 0;
  for (const r of retas) { if (provou > 1) break; await noJogo(() => {
    if (!g) abre(); const l = fora(r, 5 / Math.hypot(r.p[2] - r.p[0], r.p[3] - r.p[1]));
    g.vai(...l, 15); if (!livre(l, 143)) return;
    for (const [d, pega] of [[141, 0], [136, 1]]) {
      g.vai(...l, 15); toca(PISTOLA); g.e.jogo_tecla(g.j, MIRA, 1); anda(60, 1 / 60); const id = g.e.jogo_alvo(g.j, d, 0); assert.ok(id, 'o alvo não apareceu'); anda(40, 1 / 60);
      const t = acerta(id, 1); assert.equal(t.antes - t.depois, pega * DANO[TRONCO], `a ${d} m`); assert.equal(t.marca, pega);
    }
    g.e.jogo_tecla(g.j, MIRA, 0); provou++;
  })(); }
  assert.ok(provou, 'nenhuma reta livre: o caso não prova nada');
});

test('a marca some sozinha, pelo tempo do jogo', comAlvo(0, id => { assert.equal(acerta(id, 1).marca, 1); anda(26, 1 / 60); assert.equal(marca(), 0); }));

for (const [nome, n, dano, chega, sinal] of [['cabeça', 0, 100, 60, 3], ['tronco', 1, 55, 55, 1], ['coxa', COXA, 40, 40, 1]])
  test(`na sala, tiro em ${nome} de outro jogador é avisado por quem atira, e o servidor de hoje aceita`, noJogo(async () => {
    if (!g) abre(); const [x, z, yaw] = lugar(); toca(PISTOLA); g.e.jogo_tecla(g.j, MIRA, 1);
    const ax = x + Math.sin(yaw) * 6, az = z + Math.cos(yaw) * 6, p = [ax, g.e.jogo_altura(g.j, ax, az), az, yaw, 'idle', 0, 0, 0, 0, 0]; let ms = 0;
    const fica = q => { for (let k = 0; k < q; k++) { g.recado(JSON.stringify({ t: 'e', i: 1, ms: ms += 33, p, u: [0, 0, 0] })); anda(2, 1 / 60); } };
    try {
      g.e.jogo_sala(g.j, 1, 6, 12345); g.recado(JSON.stringify({ t: 'ola', i: 2, g: [{ i: 1, a: 7, p }], c: [], vs: [], h: 15, ha: 0, ch: 0 })); fica(40); p[3] = Math.atan2(ax - g.n(GAME.x), az - g.n(GAME.z)); fica(30); // entrar na sala põe quem joga ao lado do amigo; ele fica de costas
      const amigo = () => { for (let i = 0; i < g.n(GAME.personCount); i++) if (A(i, PERSON.friendNumber) === 1) return i; assert.fail('o amigo não apareceu'); }; mira(amigo, n, () => fica(1));
      g.sai.length = 0; assert.equal(atira().marca, sinal); fica(10);
      const fatos = g.sai.flatMap(s => JSON.parse(s).ev || []), h = fatos.filter(f => f.t === 'h'); assert.deepEqual(h.map(f => [f.a, f.d]), [[1, dano]]);
      const { entra } = await abreSala(), levou = entra('A'), atirou = entra('B'); for (const j of [levou, atirou]) j.diz({ t: 'e', ms: 1, p, c: [] }); atirou.diz({ ...h[0], a: levou.i }); assert.equal(levou.msgs.find(m => m.t === 'h')?.d, chega);
    } finally { g.e.jogo_sala(g.j, 0, 6, 0); g.e.jogo_tecla(g.j, MIRA, 0); }
  }));

test('an officer who has just appeared next to the player does not vanish', () => { // the patrol used to take a new officer for a distant one
  abre(); const N = 60; let gone = 0;
  for (let k = 0; k < N; k++) { if (k % 12 === 0) lugar(); anda(60 + k % 13, 1 / 60); const id = g.e.jogo_alvo(g.j, 6, 1); assert.ok(id, 'the officer did not appear'); anda(20, 1 / 60); gone += acha(id) < 0; }
  assert.equal(gone, 0, `${gone} of ${N} officers vanished`);
});
