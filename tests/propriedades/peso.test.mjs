import { VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { V } from './cidade.mjs'; import { comeca, DIREITA, DT, ESQUERDA, FRENTE, meu, monta, passo, solta, tecla, TRAS } from './pista.mjs';

const CARROS = { fusca: 2, opala: 3, onix: 11, hilux: 4, actros: 58 }, G = 9.8, media = (l, k) => l.reduce((s, m) => s + m[k], 0) / l.length;
const roda = (seg, ...k) => { solta(); for (const t of k) tecla(t, 1); return Array.from({ length: Math.round(seg / DT) }, () => passo()); };
// Segura a velocidade com W e vira para a direita até a curva se firmar.
function curva(kmh) { comeca(kmh / 3.6); tecla(DIREITA, 1); const l = []; let m = { v: 0 }; for (let i = 0; i < 300; i++) { tecla(FRENTE, m.v < kmh / 3.6); m = passo(); if (i >= 200) l.push(m); } return { rola: media(l, 'rola'), v: media(l, 'v'), g: media(l, 'v') * Math.abs(media(l, 'giro')) / G, raio: media(l, 'v') / Math.abs(media(l, 'giro')) }; }
function freia(kmh) { comeca(kmh / 3.6); tecla(TRAS, 1); let d = 0, mergulha = 0, m; do { m = passo(); d += Math.hypot(m.dx, m.dz); mergulha = Math.min(mergulha, m.mergulha); } while (m.f > .3 && d < 300); return { d, mergulha }; }
const medidas = {}, mede = nome => { if (!medidas[nome]) { monta(CARROS[nome]); medidas[nome] = { c12: curva(12), c80: curva(80), f40: freia(40), f80: freia(80) }; } if (process.env.VER) console.log(nome, JSON.stringify(medidas[nome])); return medidas[nome]; };

for (const nome of Object.keys(CARROS)) {
  test(`${nome}: na curva a carroceria rola para fora, e mais depressa rola mais`, () => { const { c12, c80 } = mede(nome); assert.ok(c80.rola < -4, `virando à direita a 80 km/h rolou ${c80.rola.toFixed(1)} graus`); assert.ok(c80.rola < c12.rola * 1.5, `a 80 km/h rolou ${c80.rola.toFixed(1)}, a 12 rolou ${c12.rola.toFixed(1)}`); });
  test(`${nome}: freando forte o bico mergulha, e a distância é a que a aderência dá`, () => {
    const { f40, f80 } = mede(nome), mu = (80 / 3.6) ** 2 / (2 * G * f80.d); assert.ok(f80.mergulha < -2.5, `mergulhou só ${f80.mergulha.toFixed(1)} graus`); assert.ok(mu > .55 && mu < 1.05, `parou de 80 em ${f80.d.toFixed(1)} m, o que pede aderência ${mu.toFixed(2)}`);
    const vezes = f80.d / f40.d; assert.ok(vezes > 3.5 && vezes < 4.4, `o dobro da velocidade pediu ${vezes.toFixed(1)} vezes a distância, e a energia pede 4`);
  });
  test(`${nome}: curva firme com W preso custa aderência, e nenhum carro anda num trilho`, () => { const { c80 } = mede(nome); assert.ok(c80.g < .95, `segurou ${c80.g.toFixed(2)} g a 80 km/h`); });
}

// O mesmo volante, cada vez mais depressa: enquanto o pneu dá conta o raio é o da geometria; depois a frente sai e o carro abre.
test('onix: acima de certa velocidade a frente sai, o raio cresce e o bico aponta para dentro', () => {
  monta(CARROS.onix); const raios = [20, 40, 60, 80].map(kmh => curva(kmh).raio); assert.ok(raios.every((r, i) => !i || r > raios[i - 1] * 1.4), `raios de 20 a 80 km/h: ${raios.map(r => r.toFixed(0))}`);
  comeca(60 / 3.6); const l = roda(3, FRENTE, DIREITA).slice(-60), i = meu(), sai = m => { const wb = 2.551, a = .99489, w = m.giro; return [Math.atan2(m.l + a * w, m.f) - m.volante, Math.atan2(m.l - (wb - a) * w, m.f)].map(Math.abs); };
  const [frente, tras] = [0, 1].map(k => l.reduce((s, m) => s + sai(m)[k], 0) / l.length * 180 / Math.PI); assert.ok(V(i, VEHICLE.model) === CARROS.onix && frente > tras + 2, `frente escorrega ${frente.toFixed(1)} graus e traseira ${tras.toFixed(1)}`);
});
test('Fusca, Opala e Onix são carros diferentes no mesmo roteiro', () => {
  const [f, o, x] = ['fusca', 'opala', 'onix'].map(mede); assert.ok(x.f80.d < f.f80.d - 2 && f.f80.d < o.f80.d - 4, `param de 80 em ${[f, o, x].map(m => m.f80.d.toFixed(1))} m`); assert.ok(-o.c80.rola > -f.c80.rola + 1 && -f.c80.rola > -x.c80.rola + .3, `rolam ${[f, o, x].map(m => m.c80.rola.toFixed(1))} graus`);
});
test('parado, W e curva presos: o Opala faz zerinho e o Onix, de tração dianteira, não', () => {
  const abre = t => { monta(t); comeca(); return Math.max(...roda(5, FRENTE, DIREITA).slice(90).map(m => Math.atan2(m.l, m.f) * 180 / Math.PI)); }, o = abre(CARROS.opala), x = abre(CARROS.onix); assert.ok(o > 35, `o Opala só abriu ${o.toFixed(0)} graus`); assert.ok(x < 5, `o Onix abriu ${x.toFixed(0)} graus`);
});
for (const [nome, t] of Object.entries({ ...CARROS, chevette: 33, kombi: 22, omega: 37, gol: 1 })) test(`${nome}: direita, esquerda e solta o volante com W preso, e o carro se endireita em menos de 1 s`, () => {
  monta(t); for (const kmh of [50, 70, 90, 110]) {
    comeca(kmh / 3.6); roda(.6, FRENTE, DIREITA); roda(.8, FRENTE, ESQUERDA); const l = roda(3, FRENTE).map(m => Math.abs(Math.atan2(m.l, m.f)) * 180 / Math.PI), ultimo = l.findLastIndex(e => e > 8);
    assert.ok((ultimo + 1) * DT < 1, `a ${kmh} km/h ficou de lado ${((ultimo + 1) * DT).toFixed(1)} s, até ${Math.max(...l).toFixed(0)} graus`);
  }
});
