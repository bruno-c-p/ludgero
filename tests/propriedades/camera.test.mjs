// A câmera perto de casa, quiosque, tronco, corredor e mureta. O que é parede vem do jogo_parede e dos sólidos gravados em detalhe.bin, e não das contas da câmera.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib'; import { le, paraTodo, Sorte } from './base.mjs'; import { anda, g, noJogo } from './cidade.mjs';

/** Os sólidos de detalhe.bin: quiosque, troncos, pilares, muretas. As diferenças são desfeitas como em aperto.blood. */
function solidos() {
  const abre = b => b[0] === 31 && b[1] === 139 ? zlib.gunzipSync(b) : b, d = abre(le('game/blood/detalhe.bin')), n = d.readUInt32LE(0), q = JSON.parse(abre(d.subarray(4, 4 + n))).solidos, c = abre(d.subarray(4 + n + q.at, 4 + n + q.at + q.t)), m = c.readUInt32LE(4), v = Buffer.from(c.subarray(8 + m));
  for (const [ini, lin, col, b] of JSON.parse(c.subarray(8, 8 + m))) for (let k = 0; k < col; k++) for (let l = 0, a = 0; l < lin; l++) { let x = 0; for (let h = 0; h < b; h++) x += c[8 + m + ini + h * lin * col + k * lin + l] * 2 ** (8 * h); a = (a + x) % 2 ** (8 * b); v.writeUIntLE(a, ini + (l * col + k) * b, b); }
  return Array.from({ length: q.n }, (_, k) => { const [x, z, co, si, hx, hz, base, topo, r] = Array.from({ length: 9 }, (_, i) => v.readInt32LE((k * 9 + i) * 4) / 1000); return { x, z, c: co, s: si, hx, hz, base, topo, r }; });
}
const PRACA = (x, z) => Math.hypot(x + 9.7, z + 75) < 170, TODOS = solidos(), REDONDOS = TODOS.filter(o => o.r >= .3 && o.topo - o.base > 1.5 && PRACA(o.x, o.z)), QUIOSQUES = REDONDOS.filter(o => o.r > 2);
const MURETAS = TODOS.filter(o => !o.r && o.topo - o.base > 1 && o.topo - o.base < 2.8 && Math.max(o.hx, o.hz) > 1 && Math.min(o.hx, o.hz) < .3 && PRACA(o.x, o.z));
const CASAS = JSON.parse(le('game/blood/mundo.json')).bld.filter(b => PRACA(...b[3]));
/** Poste e haste (raio menor que 30 cm) a câmera atravessa de propósito. */
const noSolido = (x, y, z) => TODOS.some(o => { if (y < o.base + .1 || y > o.topo - .05) return false; const dx = x - o.x, dz = z - o.z; return o.r ? o.r >= .3 && Math.hypot(dx, dz) < o.r - .03 : Math.max(o.hx, o.hz) >= .2 && Math.abs(dx * o.c + dz * o.s) < o.hx - .03 && Math.abs(dz * o.c - dx * o.s) < o.hz - .03; });
// um trecho de 3 m só é medido no meio dele: serve para saber se o ponto está em parede ou debaixo do chão
const naParede = (x, y, z) => g.e.jogo_parede(g.j, x - 1.5, y, z, x + 1.5, y, z) < 1;
const cam = () => [g.n(70), g.n(71), g.n(72)], eu = () => [g.n(3), g.n(47), g.n(4)], doPeito = () => { const [a, b, c] = cam(), [x, y, z] = eu(); return Math.hypot(a - x, b - y - 1.5, c - z); };
/** Põe o jogador ali, olhando para `yaw`, e deixa a câmera assentar. Falso se ali é dentro de alguma coisa. */
function poe(x, z, yaw, cima = 0) { g.vai(x, z, yaw); g.e.jogo_olha(g.j, 0, cima); anda(20); const [a, y, b] = eu(); return !naParede(a, y + .6, b) && !naParede(a, y + 1.5, b) && !noSolido(a, y + 1, b); }
/** Anda `n` quadros. A cada um, `ve(salto)` recebe o quanto a câmera andou além do que andou o jogador. */
function filma(n, ve, antes) { let c = cam(), p = eu(); for (let i = 0; i < n; i++) { antes?.(); anda(1); const d = cam(), q = eu(); ve(Math.hypot(...d.map((v, k) => v - c[k] - q[k] + p[k])), i); c = d; p = q; } }
const semPulo = (n, max, antes) => filma(n, (salto, i) => assert.ok(salto < max, `a câmera pulou ${salto.toFixed(2)} m no quadro ${i}`), antes);
const andando = f => { g.e.jogo_tecla(g.j, 0, 1); try { return f(); } finally { g.e.jogo_tecla(g.j, 0, 0); } };

/** A mureta está, em planta, entre os dois pontos. */
const entre = (o, [ax, , az], [bx, , bz]) => { for (let t = 0; t <= 1; t += .05) { const dx = ax + (bx - ax) * t - o.x, dz = az + (bz - az) * t - o.z; if (Math.abs(dx * o.c + dz * o.s) < o.hx && Math.abs(dz * o.c - dx * o.s) < o.hz) return true; } return false; };
/** De costas para a coisa redonda, a câmera cairia dentro dela. */
const dianteDe = s => { const o = s.sim(.35) ? s.um(QUIOSQUES) : s.um(REDONDOS); return { x: o.x, z: o.z, ang: s.entre(-3.14, 3.14), longe: o.r + s.entre(.5, 2.5), torto: s.entre(-.3, .3) }; };
const pertoDeCasa = s => { const b = s.um(CASAS); return { x: b[3][0], z: b[3][1], ang: s.entre(-3.14, 3.14), longe: Math.hypot(b[5], b[6]) / 2 + s.entre(.5, 3), torto: s.entre(-.4, .4) }; };
const poeLa = ({ x, z, ang, longe, torto }, vira = 0, cima = 0) => poe(x + Math.sin(ang) * longe, z + Math.cos(ang) * longe, ang + torto + vira, cima);

test('6e9a0ada: a câmera não entra no quiosque, em tronco, pilar nem parede', async () => {
  let segurou = 0;
  await paraTodo(20, s => s.sim(.6) ? dianteDe(s) : pertoDeCasa(s), noJogo((_, caso) => {
    if (!poeLa(caso)) return; const c = cam(); assert.ok(!noSolido(...c), `câmera dentro de um sólido, em ${c.map(v => v.toFixed(1))}`); assert.ok(!naParede(...c), `câmera dentro da parede, em ${c.map(v => v.toFixed(1))}`); segurou += doPeito() < 3.5;
  }));
  assert.ok(segurou > 2, 'nada ficou no caminho da câmera: o caso não prova nada');
});

test('14187236: girando a vista perto do quiosque e de tronco, a câmera não pula', async () => {
  let segurou = 0;
  await paraTodo(8, s => ({ ...dianteDe(s), v: s.sim() ? .05 : -.05 }), noJogo((_, caso) => { if (poeLa(caso)) semPulo(126, 1.2, () => { g.e.jogo_olha(g.j, caso.v, 0); segurou += doPeito() < 3; }); }));
  assert.ok(segurou > 20, 'a volta não passou por nada: o caso não prova nada');
});

/** A medida do telhado enxerga mesmo: uma câmera posta de propósito debaixo do de uma casa conta. */
function medeTelhado() {
  for (const { 3: [x, z] } of CASAS.slice(0, 6)) { g.vai(x, z); const chao = g.e.jogo_altura(g.j, x, z); let viu = false; for (let h = 2; h < 9 && !viu; h += .2) { g.e.jogo_olho(g.j, x, chao + h, z, 0, .01); anda(1); viu = g.n(100) > 0; } g.e.jogo_olho(g.j, 0, 0, 0, 0, 0); if (viu) return true; }
}
test('14187236: olhando de cima perto de casa, a câmera não entra no telhado', async () => {
  let porCima = 0; await noJogo(() => assert.ok(medeTelhado(), 'o jogo não diz quando a câmera está no telhado: o caso não prova nada'))();
  await paraTodo(60, s => ({ ...pertoDeCasa(s), cima: s.entre(.45, 1) }), noJogo((_, caso) => {
    if (!poeLa(caso, 0, caso.cima)) return; filma(40, (_, i) => assert.equal(g.n(100), 0, `câmera dentro do telhado, em ${cam().map(v => v.toFixed(1))}, no quadro ${i}`), () => g.e.jogo_olha(g.j, .03, 0)); porCima += g.n(71) - g.n(47) > 3;
  }));
  assert.ok(porCima > 10, 'a câmera não chegou à altura dos telhados: o caso não prova nada');
});

/** Andando de lado para a casa ou o quiosque: a quina passa entre o jogador e a câmera. */
const passando = gera => s => ({ ...gera(s), vira: s.entre(1.2, 1.9) * (s.sim() ? 1 : -1) });
async function passa(vezes, gera) {
  let segurou = 0;
  await paraTodo(vezes, passando(gera), noJogo((_, caso) => { if (!poeLa(caso, -caso.vira)) return; andando(() => semPulo(100, 1.6, () => { segurou += doPeito() < 3; })); }));
  assert.ok(segurou > 20, 'a câmera nunca foi apertada: o caso não prova nada');
}
const rente = s => { const c = pertoDeCasa(s); return { ...c, longe: c.longe - s.entre(0, 1.2) }; };
test('9139ce84: andando rente a casa e quiosque, a câmera não pula', () => passa(30, s => s.sim(.2) ? dianteDe(s) : rente(s)));
test('7cbb23b2: passando pela quina de uma casa, a câmera não pula', () => passa(14, pertoDeCasa));

/** Metros livres a partir de um ponto, num rumo; 9 se não há nada até `max`. */
const ate = (x, y, z, dx, dz, max) => { for (let t = .1; t <= max; t += .1) if (naParede(x + dx * t, y, z + dz * t)) return t; return 9; };
/** Um corredor junto da casa: parede a menos de 1,3 m atrás e na frente, e saída por uma das pontas. Com menos de meio metro nas costas não há de onde subir. */
function corredor({ casa, semente }) {
  const b = CASAS[casa], s = new Sorte(semente), R = Math.hypot(b[5], b[6]) / 2 + 4; g.vai(b[3][0], b[3][1]); anda(3);
  for (let i = 0; i < 1500; i++) {
    const x = b[3][0] + s.entre(-R, R), z = b[3][1] + s.entre(-R, R), a = s.entre(-3.14, 3.14), y = g.e.jogo_altura(g.j, x, z) + 1.5, dx = Math.sin(a), dz = Math.cos(a); if (naParede(x, y, z)) continue;
    const tras = ate(x, y, z, -dx, -dz, 1.3); if (tras > 1.3 || tras < .5) continue; const frente = ate(x, y, z, dx, dz, 2.6 - tras); if (tras + frente < 2.6 && frente > .35 && (ate(x, y, z, dz, -dx, 4) > 4 || ate(x, y, z, -dz, dx, 4) > 4)) return { x, z, a };
  }
}
/** Sem beiral em cima: debaixo dele a câmera não tem para onde subir. */
function ceuAberto(x, z) { const chao = g.e.jogo_altura(g.j, x, z); let livre = true; for (let h = 1.8; h < 4.5 && livre; h += .25) { g.e.jogo_olho(g.j, x, chao + h, z, 0, .01); anda(1); livre = g.n(100) === 0; } g.e.jogo_olho(g.j, 0, 0, 0, 0, 0); return livre; }
/** Falso se o caso não dá num corredor a céu aberto. */
function noCorredor(caso) {
  const c = corredor(caso); if (!c || !ceuAberto(c.x, c.z) || !poe(c.x, c.z, c.a)) return false; anda(20); assert.ok(doPeito() > .75, `a câmera ficou a ${doPeito().toFixed(2)} m do peito, e o boneco some`); assert.ok(!naParede(...cam()), 'câmera dentro da parede'); return true;
}
test('e1ea90d9: de costas para a parede num corredor estreito, a câmera mostra o boneco', async () => {
  let achados = 0;
  await paraTodo(30, s => ({ casa: s.inteiro(0, CASAS.length - 1), semente: s.inteiro(0, 1e6) }), noJogo((_, caso) => { achados += noCorredor(caso); }));
  assert.ok(achados > 3, 'não achou corredor: o caso não prova nada');
});
// um canto achado numa rodada funda: a parede tem 3,5 m, pelo ombro a vista sobe por cima dela e pelo meio raspa no alto
test('7cbb23b2: num canto de corredor, a câmera sobe pelo ombro e mostra o boneco', noJogo(() => assert.ok(noCorredor({ casa: 19, semente: 450876 }), 'o canto sumiu do mapa: o caso não prova nada')));

test('e1ea90d9: andando junto de uma mureta, a câmera passa por cima sem pular', async () => {
  let cruzou = 0;
  await paraTodo(24, s => { const k = s.inteiro(0, MURETAS.length - 1), o = MURETAS[k], l = s.sim() ? 1 : -1, fino = o.hz < o.hx, ang = Math.atan2(fino ? -o.s * l : o.c * l, fino ? o.c * l : o.s * l); return { k, x: o.x, z: o.z, ang, longe: Math.min(o.hx, o.hz) + s.entre(.5, 3), torto: s.entre(-1.2, 1.2), vira: s.entre(-3.14, 3.14) }; },
    noJogo((_, caso) => { if (!poeLa(caso, caso.vira)) return; const o = MURETAS[caso.k]; andando(() => semPulo(90, 1.6, () => { cruzou += entre(o, cam(), eu()); })); }));
  assert.ok(cruzou > 20, 'a mureta nunca ficou entre a câmera e o jogador: o caso não prova nada');
});
