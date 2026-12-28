// Quem decide sozinho pintar um quadro sim, outro não (ritmo, em game/blood/comando.js), diante de qualquer aparelho.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
globalThis.window ??= globalThis; globalThis.location ??= new URL('http://localhost/blood/'); globalThis.document ??= { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], body: { dataset: {}, classList: { contains: () => false } }, addEventListener() { } }; globalThis.localStorage ??= {};
const { ritmo } = await importa('game/blood/comando.js');
/** Um aparelho: `quadro(ligado, s)` diz quantos ms leva cada quadro no segundo `s`. Devolve em que instantes, em s, a ajuda ligou e desligou. */
const roda = (segundos, quadro, antes = null, fraco = false) => { let ligado = false, t = 0; const trocas = [], anda = ritmo(antes, sim => { if (sim !== ligado) trocas.push([t / 1000, sim]); ligado = sim; }, () => { }, fraco); while (t < segundos * 1000) { const ms = quadro(ligado, t / 1000); t += ms; anda(ms); } return { trocas, ligado }; };

test('2237d311: a 60 por segundo, tranco solto não liga a ajuda', () => paraTodo(300, s => ({ base: s.entre(15.5, 17.5), trancos: Array.from({ length: 60 }, () => s.entre(45, 240)) }), ({ base, trancos }) => {
  let visto = -1; const { trocas } = roda(60, (_, seg) => { const k = Math.floor(seg); if (k !== visto) { visto = k; return trancos[k] ?? base; } return base; }); assert.deepEqual(trocas, []); // um tranco em cada segundo
}));
test('a5573125: acima de 45 por segundo a ajuda nunca liga; bem abaixo, e rendendo, liga', () => paraTodo(300, s => ({ fps: s.sim() ? s.entre(46, 60) : s.entre(12, 43), rende: s.entre(.5, .8) }), ({ fps, rende }) => {
  const { trocas, ligado } = roda(40, lig => 1000 / fps * (lig ? rende : 1)); if (fps > 45) assert.deepEqual(trocas, []); else assert.ok(ligado, 'não ligou');
}));
test('fb3c8b26: no aparelho em que a ajuda rende, trecho pesado na hora da prova não o deixa muito tempo sem ela', () => paraTodo(200, s => ({ ms: s.entre(24, 40), rende: s.entre(.55, .75), cena: Array.from({ length: 200 }, () => s.sim(.3) ? s.entre(1.4, 1.9) : 1) }), ({ ms, rende, cena }) => {
  let sem = 0, pior = 0; roda(300, (lig, seg) => { const q = ms * (cena[Math.floor(seg / 2)] ?? 1) * (lig ? rende : 1); sem = lig ? 0 : sem + q; pior = Math.max(pior, sem); return q; });
  assert.ok(pior < 28e3, `passou ${(pior / 1000).toFixed(0)} s seguidos sem a ajuda`); // com o defeito eram 30, depois 60 e 120
}));
