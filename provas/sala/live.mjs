import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { pessoa, carro, relata, PROTO } from './mundo.mjs';
const PORT = 8811, SLEEP = 14e3, wait = ms => new Promise(r => setTimeout(r, ms)), folder = fileURLToPath(new URL('../../servidor/', import.meta.url));
const server = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', `.wrangler/proofs-${process.pid}`], { cwd: folder, stdio: 'ignore', detached: true }); process.on('exit', () => { try { process.kill(-server.pid); } catch { } });
let up = false; for (let i = 0; i < 160 && !up; i++) { try { up = (await fetch(`http://localhost:${PORT}/sala/`)).ok; } catch { await wait(250); } } if (!up) { console.log('OPEN S-AOVIVO wrangler did not come up'); process.exit(1); }
const J = async (s, extra = {}) => {
  const ws = new WebSocket(`ws://localhost:${PORT}/sala/${s}-${process.pid}`), m = []; ws.onmessage = e => m.push(JSON.parse(e.data)); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); const j = { m, say: q => ws.send(JSON.stringify(q)), leave: () => ws.close(1000), see: async (t, ms = 4000) => { for (const f = performance.now() + ms; performance.now() < f; await wait(15)) { const k = m.findIndex(q => q.t === t); if (k >= 0) return m.splice(k, 1)[0]; } return null; } };
  j.say({ t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0, ...extra }); j.hello = await j.see('ola'); return j;
};
const e = (p, c = [], extra = {}) => ({ t: 'e', ms: 1, p, c, ...extra }), street = (id, x) => [id, 'p', 5, 0, 0, 0, 1, 1, ...(x ? [x] : [])];

const need = (x, o) => { if (!x) throw new Error('setup failed: ' + o); return x; }, SHOT = { t: 's', p: [0, 0, 0, 0, 0, 0] };
const settled = async (from, to) => { from.say(SHOT); need(await to.see('s', 9000), 'the room did not answer'); };
const see = async (j, t, o = t) => need(await j.see(t, 9000), 'did not arrive: ' + o);

const cases = {
  async 'S-SONO-SOME'() { const a = await J('some'); a.say(e(pessoa(1, 'a'), [carro('a', 1, 1)])); await see(a, 'teu'); a.say({ t: 'fora' }); await wait(SLEEP); const c = await J('some'); await see(a, 'acordou'); need(c.hello.g[0].p[8] === 'a', 'the driver is not in the car'); return !c.hello.c.some(k => k[0] === 'a' && k[3] === 1 && k[21] === a.hello.i); },
  async 'S-SONO-ROUBA'() {
    const a = await J('rouba'); a.say(e(pessoa(1), [carro('a', 0, 1, 5)])); await see(a, 'teu'); a.say(e(pessoa(1, 'a'), [carro('a', 1, 1, 900)])); await see(a, 'teu'); a.say({ t: 'fora' }); await wait(SLEEP); const c = await J('rouba'); await see(a, 'acordou'); c.say(e(pessoa(1, 'a'), [carro('a', 1, 1, 5)])); const n = await c.see('n', 9000); return !(n?.c[21] === a.hello.i && n.c[3] === 1 && n.c[5] === 900);
  },
  async 'S-SONO-FANTASMA'() {
    const a = await J('fant'), b = await J('fant'); b.say(e(pessoa(1))); await see(a, 'e'); a.say(e(pessoa(1), [], { v: [street('p1', { r: 1 })] })); need((await see(b, 'e')).v?.length === 1, 'b did not see the pedestrian'); b.say({ t: 'fora' }); await settled(b, a); a.say({ t: 'fora' }); await settled(a, b); need(!b.m.some(q => q.t === 'dono'), 'the pedestrian changed owner');
    await wait(SLEEP); b.say(e(pessoa(1))); await see(a, 'e'); await see(b, 'acordou'); a.leave(); await see(b, 'tchau'); const c = await J('fant'); await settled(c, b); return !b.m.some(q => q.t === 'some' || q.t === 'dono');
  },
  async 'S-POLICIA'() { const a = await J('pm'), b = await J('pm'); b.say(e(pessoa(1))); await see(a, 'e'); a.say(e(pessoa(1), [], { v: [street('p1', { r: 1, k: 1, f: 1 })] })); need((await see(b, 'e')).v?.length === 1, 'b did not see the police officer'); a.say({ t: 'fora' }); need((await see(b, 'some')).ids[0] === 'p1', 'something else disappeared'); for (let i = 0; i < 5; i++) a.say(e(pessoa(1), [], { v: [street('p1')] })); await settled(a, b); return b.m.filter(q => q.t === 'e').length === 5 && b.m.every(q => !q.v && !q.vs); },
  async 'S-CORRIDA'() {
    let swapped = 0, rounds = 0; await Promise.all(Array.from({ length: 8 }, async (_, k) => { const b = await J('corre' + k); let a = await J('corre' + k); for (const f = performance.now() + SLEEP; performance.now() < f;) { b.m.length = 0; const i = a.hello.i; a.leave(); a = await J('corre' + k); let o = []; for (const g = performance.now() + 5000; performance.now() < g && o.length < 2; await wait(5)) o = b.m.filter(q => q.t === 'chega' || q.t === 'tchau').map(q => q.t + q.i); rounds++; if (o.length < 2) race.missing++; else if (a.hello.i !== i) race.other++; else if (o[0] === 'chega' + i) { swapped++; race.order ??= o.join(' > '); } } }));
    race.rounds = rounds; race.swapped = swapped; if (race.missing) throw new Error(`${race.missing} handovers without an answer in 5 s`); return swapped > 0;
  },
};
const race = { rounds: 0, other: 0, missing: 0 };
const r = Object.fromEntries(await Promise.all(Object.entries(cases).map(async ([k, f]) => [k, await f().catch(x => (console.log('#', k, x.message), null))])));
console.log('# race:', JSON.stringify(race));
const v = k => r[k] === null ? 'OPEN' : r[k] ? 'REFUTED' : 'TESTED';
relata([
  ['S-SONO-SOME', v('S-SONO-SOME'), 'TESTED', 'after sleeping, the room still has every car someone is in'],
  ['S-SONO-ROUBA', v('S-SONO-ROUBA'), 'TESTED', 'after sleeping, nobody takes the wheel from whoever is driving'],
  ['S-SONO-FANTASMA', v('S-SONO-FANTASMA'), 'REFUTED', "whoever leaves takes along what they were simulating on the others' screens"],
  ['S-POLICIA', v('S-POLICIA'), 'REFUTED', 'the police one player simulates are the same the others see'],
  ['S-CORRIDA', v('S-CORRIDA'), 'TESTED', `whoever joins the instant another leaves does not inherit the number before the tchau (${race.rounds} handovers, ${race.other} with the departure still on its way)`],
]); process.exit();
