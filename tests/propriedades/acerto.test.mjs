import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreSala } from './base.mjs'; import { A, abre, anda, g, naRua, noJogo, RUAS, toca } from './cidade.mjs';

const FOGO = 11, MIRA = 12, PISTOLA = 20, CABECA = 0, TRONCO = 1, BRACO = 2, PERNA = 3, SOM = 22, COXA = 8, SEGUE = 4;
const DANO = { [CABECA]: 100, [TRONCO]: 55, [BRACO]: 30, [PERNA]: 40 };
const CALMAS = RUAS.filter(r => !r.ponte && r.p.length >= 4 && Math.hypot(r.p[0], r.p[1]) > 1500 && Math.hypot(r.p[2] - r.p[0], r.p[3] - r.p[1]) > 40); let vez = 0;
const acha = id => { for (let i = 0; i < g.n(18); i++) if (A(i, 11) === id) return i; return -1; };
const membro = (i, n) => Array.from({ length: 8 }, (_, k) => g.e.jogo_regiao(g.j, i, n, k)), meio = m => [0, 1, 2].map(k => (m[k] + m[k + 3]) / 2);
const marca = () => g.relatos[4][32], ecos = () => { const d = g.relatos[0], de = 32 + d[20] * 20 + d[21] * 10; return Array.from({ length: d[22] }, (_, i) => d.slice(de + i * 5, de + i * 5 + 5)); };
function aponta([x, y, z]) {
  for (let q = 0; q < SEGUE; q++) {
    const d = g.relatos[0], v = [x - d[0], y - d[1], z - d[2]], volta = a => Math.atan2(Math.sin(a), Math.cos(a));
    g.e.jogo_olha(g.j, -volta(Math.atan2(v[0], v[2]) - Math.atan2(d[3], d[5])), -(Math.atan2(v[1], Math.hypot(v[0], v[2])) - Math.asin(d[4]))); anda(1, 1 / 60);
  }
}
function cena(pm = 0) {
  g.vai(...naRua(CALMAS[vez++ * 7 % CALMAS.length], 0, .4), 15); toca(PISTOLA); g.e.jogo_tecla(g.j, MIRA, 1); anda(60, 1 / 60);
  const id = g.e.jogo_alvo(g.j, 6, pm); assert.ok(id, 'o alvo não apareceu'); anda(40, 1 / 60); return id;
}
function atira() {
  const sons = []; g.e.jogo_tecla(g.j, FOGO, 1); anda(1, 1 / 60); g.e.jogo_tecla(g.j, FOGO, 0); sons.push(...ecos()); anda(1, 1 / 60); sons.push(...ecos());
  assert.ok(sons.some(e => e[0] === 11), 'não atirou: o caso não prova nada'); return { marca: marca(), som: sons.filter(e => e[0] === SOM).map(e => e[4]) };
}
const comAlvo = (pm, f) => noJogo(() => { if (!g) abre(); try { return f(cena(pm)); } finally { g.e.jogo_tecla(g.j, MIRA, 0); } });
function acerta(id, n) { for (let q = 0; q < 3; q++) aponta(meio(membro(acha(id), n))); const antes = A(acha(id), 18); return { antes, ...atira(), depois: A(acha(id), 18) }; }

for (const [nome, n, regiao, pm, sinal] of [
  ['cabeça', 0, CABECA, 0, 7], ['tronco', 1, TRONCO, 0, 1], ['coxa', COXA, PERNA, 0, 1], ['canela', COXA + 1, PERNA, 0, 1], ['braço', 2, BRACO, 0, 1],
  ['cabeça de policial', 0, CABECA, 1, 7], ['tronco de policial', 1, TRONCO, 1, 1], ['perna de policial', COXA, PERNA, 1, 1],
]) test(`tiro em ${nome} dá o dano da região e a marca certa`, comAlvo(pm, id => {
  assert.equal(membro(acha(id), n)[7], regiao); const r = acerta(id, n);
  assert.equal(r.antes, pm ? 90 : 60); assert.equal(r.antes - r.depois, DANO[regiao]); assert.equal(r.marca, sinal); assert.deepEqual(r.som, [sinal]);
}));

test('tiro no queixo é na cabeça, não no tronco', comAlvo(0, id => {
  for (let q = 0; q < 3; q++) { const [x, y, z, , , , r] = membro(acha(id), 0); aponta([x, y - r * .4, z]); }
  assert.equal(atira().marca, 7); assert.equal(A(acha(id), 18), 60 - DANO[CABECA]);
}));

test('o segundo tiro na perna, com a pessoa ainda zonza, derruba de vez, e a marca diz', comAlvo(0, id => { assert.equal(acerta(id, COXA).marca, 1); anda(8, 1 / 60); const r = acerta(id, COXA); assert.equal(r.marca, 5); assert.ok(r.depois <= 0); }));

test('tiro que passa rente não acerta nem marca: dos dois lados da cabeça e por cima dela', async () => { for (const [dl, dy] of [[.17, 0], [-.17, 0], [0, .2]]) await comAlvo(0, id => {
  for (let q = 0; q < 3; q++) { const i = acha(id), [x, y, z] = meio(membro(i, 0)), yaw = A(i, 3); aponta([x + Math.cos(yaw) * dl, y + dy, z - Math.sin(yaw) * dl]); }
  const r = atira(); assert.equal(A(acha(id), 18), 60, `pegou a ${dl}, ${dy}`); assert.equal(r.marca, 0); assert.deepEqual(r.som, []);
})(); });

test('a marca some sozinha, pelo tempo do jogo', comAlvo(0, id => { assert.equal(acerta(id, 1).marca, 1); anda(26, 1 / 60); assert.equal(marca(), 0); }));

for (const [nome, n, dano, chega, sinal] of [['cabeça', 0, 100, 60, 3], ['tronco', 1, 55, 55, 1], ['coxa', COXA, 40, 40, 1]])
  test(`na sala, tiro em ${nome} de outro jogador é avisado por quem atira, e o servidor de hoje aceita`, noJogo(async () => {
    if (!g) abre(); const [x, z, yaw] = naRua(CALMAS[vez++ * 7 % CALMAS.length], 0, .4); g.vai(x, z, yaw, 15); toca(PISTOLA); g.e.jogo_tecla(g.j, MIRA, 1);
    const ax = x + Math.sin(yaw) * 6, az = z + Math.cos(yaw) * 6, p = [ax, g.e.jogo_altura(g.j, ax, az), az, yaw + Math.PI, 'idle', 0, 0, 0, 0, 0]; let ms = 0;
    const fica = q => { for (let k = 0; k < q; k++) { g.recado(JSON.stringify({ t: 'e', i: 1, ms: ms += 33, p, u: [0, 0, 0] })); anda(2, 1 / 60); } };
    try {
      g.e.jogo_sala(g.j, 1, 6, 12345); g.recado(JSON.stringify({ t: 'ola', i: 2, g: [{ i: 1, a: 7, p }], c: [], vs: [], h: 15, ha: 0, ch: 0 })); fica(40);
      const amigo = () => { for (let i = 0; i < g.n(18); i++) if (A(i, 9) === 1) return i; assert.fail('o amigo não apareceu'); }; for (let q = 0; q < 3; q++) { aponta(meio(membro(amigo(), n))); fica(1); }
      g.sai.length = 0; assert.equal(atira().marca, sinal); fica(10);
      const fatos = g.sai.flatMap(s => JSON.parse(s).ev || []), h = fatos.filter(f => f.t === 'h'); assert.deepEqual(h.map(f => [f.a, f.d]), [[1, dano]]);
      const { entra } = await abreSala(), levou = entra('A'), atirou = entra('B'); atirou.diz({ ...h[0], a: levou.i }); assert.equal(levou.msgs.find(m => m.t === 'h')?.d, chega);
    } finally { g.e.jogo_sala(g.j, 0, 6, 0); g.e.jogo_tecla(g.j, MIRA, 0); }
  }));
