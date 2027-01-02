import { read, relayedCar, newRoom, finish } from './_room.mjs';

const wreck = read('blood/jogo/destroco.blood'), workshop = read('blood/jogo/oficina.blood'), workshopJs = read('game/blood/oficina.js'), events = read('blood/server/events.blood'), state = read('blood/server/state.blood');
const L = [];
const put = (id, ok, expected, claim) => L.push({ id, verdict: ok ? 'PROVED' : 'REFUTED', expected, claim });
const bitsOf = m => [...Array(32).keys()].filter(b => (m >>> b) & 1);

const C = {};
for (const [, n, v] of wreck.matchAll(/pub const (\w+): u32 = 1 << (\d+)/g)) C[n] = (1 << +v) >>> 0;
const GLASS = wreck.match(/pub const VIDROS: u32 = ([^\n]*)/)[1].split('|').reduce((a, n) => (a | C[n.trim()]) >>> 0, 0);
const MASK = Number(events.match(/"l"\)\) & (0x[0-9a-f]+)/i)[1]) >>> 0;
const s = newRoom(), a = s.enter(), b = s.enter();
s.say(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-1', 'gol', 0, 0, 0, ...Array(16).fill(0)]] });
s.say(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0] });
const relayed = [];
for (let k = 0; k < 32; k++) { a.take(); s.say(b, { t: 'd', id: 's9-1', d: 0.01, l: (1 << k) >>> 0 }); const m = a.take().find(m => m.t === 'd'); if (m?.l) relayed.push(k); }
put('B1', GLASS === MASK && relayed.join() === bitsOf(GLASS).join(), 'PROVED',
  `VIDROS = 0x${GLASS.toString(16)} and the room lets through exactly bits ${relayed.join(',')}`);

const FIELDS = Function(`return ${workshopJs.match(/const CASAS = (\{[^}]*\})/)[1]}`)();
const mask = ([, from, n]) => (((1 << n) - 1) << from) >>> 0;
let disjoint = true;
for (const k of ['ka', 'kb']) { let used = 0; for (const c of Object.values(FIELDS).filter(c => c[0] === k)) { if (used & mask(c)) disjoint = false; used = (used | mask(c)) >>> 0; } }
const reads = [...workshop.matchAll(/campo\(\w+\.(ka|kb), (\d+), (\d+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
const stray = reads.filter(([k, from, n]) => !Object.values(FIELDS).some(c => c[0] === k && c[1] === from && c[2] === n));
put('B2', disjoint && stray.length === 0 && reads.length > 0, 'PROVED', `the ${Object.keys(FIELDS).length} fields on the page do not overlap and each of the ${reads.length} reads in oficina.blood lands in one field`);

const union = names => names.reduce((m, n) => (m | mask(FIELDS[n])) >>> 0, 0);
const findMask = (re) => { const m = workshop.match(re); if (!m) throw new Error('mask is gone: ' + re); return m; };
const m1 = Number(findMask(/c\.ka & (0x[0-9A-F]+) == 0 \{ return \(0\.0, 0\.0\) \}/)[1]);
const [, kaWheels, kbShift, kbWheels] = findMask(/solta_rodas\(c: Carrinho\) -> bool \{ \(c\.ka & (0x[0-9A-F]+)\) \| \(c\.kb >> (\d+) & (0x[0-9A-F]+)\)/);
const m2 = Number(kaWheels), m3 = (Number(kbWheels) << +kbShift) >>> 0;
const m4 = Number(findMask(/v\.kb & (0x[0-9A-F]+) == 0 \|\|/)[1]);
put('B3a', m1 === union(['frente', 'tras']), 'PROVED', 'ka & 0x3FF (regulado and raspa_no_chao) is exactly front and rear height');
put('B3b', m2 === union(['frente', 'tras', 'cambagem', 'fora', 'aro']), 'PROVED', 'the ka part of solta_rodas is exactly height, camber, wheel offset and rim');
const wheelsKb = union(['corRoda', 'temCor', 'roda']);
put('B3c', m3 === wheelsKb, 'REFUTED', `the kb part of solta_rodas (bits ${bitsOf(m3)[0]}-${bitsOf(m3).at(-1)}) should be only wheel color, has-color and wheel design; it includes ${bitsOf(m3 & ~wheelsKb).map(b => Object.entries(FIELDS).find(([, c]) => c[0] === 'kb' && mask(c) >>> b & 1)?.[0] + '@' + b).join(', ')}`);
put('B3d', m4 === union(['neon']), 'PROVED', 'kb & 0xFFF (neon light) is exactly the neon color');

const cut = Number(state.match(/CAR_COLOR\]\) & (0x[0-9a-f]+)/i)[1]);
const fleet = read('blood/jogo/frota.blood');
const colors = [...fleet.matchAll(/cores: \[(\d[^\]]*)\]/g)].flatMap(m => m[1].split(',').map(Number));
const palette = Function(`return ${workshopJs.match(/const CORES = (\[\[.*?\]\])/)[1]}`)().map(([c]) => c);
const tooBig = [...colors, ...palette].filter(c => (c & cut) !== c || c < 0);
const s2 = newRoom(), x = s2.enter(), y = s2.enter(), largest = Math.max(...colors, ...palette);
s2.say(x, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-2', 'gol', largest, 0, 0, ...Array(16).fill(0)]] });
const seen = y.take().find(m => m.t === 'e')?.c[0][2];
put('B4', tooBig.length === 0 && seen === largest && colors.length > 0, 'PROVED', `the ${colors.length} factory colors and the ${palette.length} workshop colors fit in the 24 bits the room keeps`);

const values = [0, 1, 0x7fffffff, 0x80000000, 0xffffffff, 0xa3000000, ...bitsOf(0xffffffff).map(k => (1 << k) >>> 0)];
const changed = [];
for (const v of values) for (const [ka, kb, body] of [[v, 0, 0], [0, v, 0], [0, 0, v], [v, v, v]]) {
  const c = ['s9-3', 'gol', 0, 0, 0, ...Array(16).fill(0), ...(ka | kb | body ? [0, ka, kb] : []), ...(body ? [body] : [])];
  const r = relayedCar(c), want = ka | kb | body ? [ka, kb, ...(body ? [body] : [])] : [];
  if (!r || JSON.stringify(r.slice(22)) !== JSON.stringify(want)) changed.push([ka, kb, body]);
}
put('B5', changed.length === 0, 'PROVED', `ka, kb and lata in ${values.length * 4} edge combinations leave the room as they came in`);

finish(L);
