import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa } from './base.mjs';
import { abre, anda, g, toca, walkHome } from './cidade.mjs';

const KIOSK = [-9.7, -78.6], START = 400, COUNTER = 12, BANNER = 15, CASH = 'gtasl_grana', REWARD = 'gtasl_missao_cuca', COW_REWARD = 'gtasl_missao_mimosa', START_COW = 402;
const kept = new Map(), writes = []; let full = false, panel = null;
const storage = { getItem: k => kept.get(k) ?? null, setItem(k, v) { if (full) throw new Error('full'); kept.set(k, v); writes.push(k); } };
const any = new Proxy(() => any, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () { } : any, set: () => true, apply: () => any });
const page = new Proxy({}, { get: (_, k) => k === 'body' ? { classList: any, dataset: {} } : any });
Object.assign(globalThis, { window: globalThis, document: page, localStorage: storage, TELA: any, location: new URL('http://localhost/blood/'), addEventListener() { }, matchMedia: () => any }); Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });

globalThis.fetch = () => new Promise(() => { }); const repeat = setInterval; globalThis.setInterval = (...a) => { const t = repeat(...a); t.unref(); return t; };

const Instance = WebAssembly.Instance;
WebAssembly.Instance = function (m, { env }) {
  let memory; const text = env.pagina_texto, report = env.pagina_relato, last = [];
  const wasm = new Instance(m, { env: { ...env,
    pagina_texto: (k, p, n) => { text(k, p, n); const t = Buffer.from(new Uint8Array(memory.buffer, p >>> 0, n)).toString(); if ((k === BANNER || k === 16) && last[k] !== t) { last[k] = t; panel?.diz(k, t); } },
    pagina_relato: (k, p, n) => { report(k, p, n); if (k === 4) panel?.recebe(new Float32Array(memory.buffer, p >>> 0, n)); },
  } }); memory = wasm.exports.memory; return wasm;
};
const { ligaPainel } = await importa('game/blood/painel.js'), { REWARD_KEYS, openMissionReward } = await importa('game/blood/mission_reward.js');

function reload() {
  panel = null; abre(); const cash = JSON.parse(storage.getItem(CASH)); if (Number.isFinite(cash)) g.e.jogo_grana(g.j, cash);
  REWARD_KEYS.forEach((k, i) => { if (openMissionReward(() => storage, k).saved()) g.e.jogo_mission_rewarded(g.j, i); });
  panel = ligaPainel({ nomes: () => '', avisa() { }, balcao: { escolhe() { }, fecha() { }, guarda: v => storage.setItem(CASH, JSON.stringify(v)) }, guardaForma() { } }); anda(4);
}
const fresh = saved => { kept.clear(); full = false; for (const [k, v] of Object.entries(saved)) kept.set(k, JSON.stringify(v)); reload(); writes.length = 0; };
const money = () => g.n(GAME.money), cash = () => JSON.parse(kept.get(CASH) ?? 'null'), active = () => g.n(GAME.deliveryActive) === 1;
const counter = () => { g.vai(...KIOSK); anda(30); toca(17); anda(3); return g.textos[COUNTER]; };
const start = label => { assert.match(counter(), label); g.e.jogo_escolhe(g.j, START); anda(4); assert.ok(active(), 'the mission did not start'); };
const play = (label = /Missão: /) => {
  start(label); for (let stop = 0; stop < 3; stop++) { const x = g.n(GAME.deliveryX); g.vai(x + 1.2, g.n(GAME.deliveryZ)); for (let i = 0; i < 150 && active() && g.n(GAME.deliveryX) === x; i++) anda(1); }
  anda(4); assert.ok(!active(), 'the mission did not end');
};

test('reload and replay: the reward is paid once and the balance from before is kept', () => {
  fresh({ [CASH]: 1234 }); assert.equal(money(), 1234); play(); assert.deepEqual([money(), cash()], [1384, 1384]);
  assert.ok(writes.indexOf(REWARD) >= 0 && writes.indexOf(REWARD) < writes.indexOf(CASH), `the money was saved before the reward mark: ${writes}`);
  for (let i = 0; i < 2; i++) { reload(); assert.equal(money(), 1384); play(/Repetir: /); assert.deepEqual([money(), cash()], [1384, 1384]); }
});

test('losing marks nothing: after a reload the retry still pays, once', () => {
  fresh({ [CASH]: 50 }); start(/Missão: /); g.vai(900, 900); for (let i = 0; i < 4000 && active(); i++) anda(1, .1);
  assert.ok(!active()); assert.deepEqual([money(), kept.has(REWARD)], [50, false]); reload(); play(); assert.deepEqual([money(), cash()], [200, 200]); reload(); play(/Repetir/); assert.equal(money(), 200);
});

test('in a room it pays nothing and keeps the solo reward for later', () => {
  fresh({ [CASH]: 700 }); g.e.jogo_sala(g.j, 1, 3, 77); g.recado(JSON.stringify({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 })); play(); assert.deepEqual([money(), kept.has(REWARD)], [700, false]);
  g.e.jogo_sala(g.j, 0, 0, 0); play(/Repetir/); assert.deepEqual([money(), kept.has(REWARD)], [850, true]);
});

test('a refused write is tried again before any money is saved', () => {
  kept.clear(); full = true; const reward = openMissionReward(() => storage); reward.claim(); assert.equal(reward.saved(), false); full = false; reward.save(); assert.equal(reward.saved(), true);
  assert.equal(openMissionReward(() => { throw new Error('denied'); }).saved(), false);
});

const fetchCow = () => {
  assert.match(counter(), /A Fuga da Mimosa/); g.e.jogo_escolhe(g.j, START_COW); anda(4); assert.ok(active(), 'the second mission did not start');
  g.vai(g.n(GAME.deliveryX) + 1.2, g.n(GAME.deliveryZ)); for (let i = 0; i < 150 && !g.textos[14].startsWith('Procura'); i++) anda(1);
  g.vai(452, -443); for (let i = 0; i < 150 && !g.textos[14].startsWith('Traz'); i++) anda(1); anda(10);
  walkHome(); for (let i = 0; i < 300 && active(); i++) anda(1); anda(4); assert.ok(!active(), 'the second mission did not end');
};

test('the second mission stays locked until the first is paid, and both survive a reload without paying twice', () => {
  fresh({ [CASH]: 50 }); assert.doesNotMatch(counter(), /Mimosa/); toca(17); play(); assert.equal(money(), 200); reload(); fetchCow(); assert.deepEqual([money(), cash(), kept.get(COW_REWARD)], [400, 400, '1']);
  assert.ok(writes.indexOf(COW_REWARD) < writes.lastIndexOf(CASH), `the money was saved before the reward mark: ${writes}`);
  reload(); assert.match(counter(), /Repetir: A Fuga da Mimosa/); toca(17); fetchCow(); assert.deepEqual([money(), cash()], [400, 400]);
});
