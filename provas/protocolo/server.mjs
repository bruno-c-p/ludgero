import { read, relayedCar, relayedLive, relayedPlayer, newRoom, finish } from './_room.mjs'; import { LIMITS } from '../../game/js/proto.js';

const net = read('blood/jogo/rede.blood'), world = read('blood/jogo/mundo.blood'), fleet = read('blood/jogo/frota.blood'), update = read('blood/server/update.blood'), room = read('blood/server/room.blood');
const L = [];
const put = (id, verdict, expected, claim) => L.push({ id, verdict, expected, claim });
const pr = ok => ok ? 'PROVED' : 'REFUTED';
const cst = (s, re) => { const m = s.match(re); if (!m) throw new Error('is gone: ' + re); return m; };

const limit = x => LIMITS[x.replace('MOST_', '').toLowerCase()] ?? +x;

const X0 = +cst(world, /pub const X0: f32 = (-?[\d.]+)/)[1], Z0 = +cst(world, /pub const Z0: f32 = (-?[\d.]+)/)[1];
const LX = +cst(world, /pub const LADO_X: f32 = ([\d.]+)/)[1], LZ = +cst(world, /pub const LADO_Z: f32 = ([\d.]+)/)[1];
const [, mod24, offset] = cst(net, /j\.sala\.sess = \(sorte\.to_u64\(\) % (0x[0-9A-F]+)\) \+ (\d+)/);
const SESS_MAX = Number(mod24) - 1 + +offset, SESS_MIN = +offset;
const longestNid = `s${SESS_MAX}-${2 ** 32 - 1}`;

const nids = ['f-0', 'v-1', `v-${2 ** 32 - 1}`, 'p-38', `c-${(1023 << 14 | 1023 << 4 | 15)}`, `s${SESS_MIN}-0`, longestNid];
const refused = nids.filter(id => !relayedCar([id, 'gol', 0, 0, 0, ...Array(16).fill(0)]));
put('S1', pr(refused.length === 0 && SESS_MIN > 4), 'PROVED', `every nid from the game fits the room's grammar (the longest, ${longestNid}, has ${longestNid.length}  of 24 letters) and sess >= ${SESS_MIN} does not collide with f-, v-, p-, c-`);

const SEATS = Math.max(...[...fleet.matchAll(/cabem: (\d+)/g)].map(m => +m[1]));
const handMax = (8 + 1) << 2 | 63 << 6 | 3;
const corners = [[X0, Z0], [X0 + LX, Z0 + LZ]];
const bad = [];
for (const [x, z] of corners) for (let seat = 0; seat < SEATS; seat++) for (const onTop of [false, true]) {
  const p = [x, 900, z, -3.142, 'sit', 0, -1.2, handMax, longestNid, seat, ...(onTop ? [longestNid, x, 3, z, 3.142] : [])];
  const r = relayedPlayer(p);
  if (!r || JSON.stringify(r) !== JSON.stringify(p)) bad.push(p);
}
put('S2', pr(bad.length === 0), 'PROVED', `the game's person at the map corners, in each seat up to ${SEATS - 1}, with marks ${handMax}, passes through the room uncut`);

const u = 2 ** 32 - 1, n12 = Array(12).fill(-4296.99), n3 = [9, -9, 9];
const liveEntities = [
  [longestNid, 'hilux', ...n12, 127, ...n3, { c: 0xffffff, g: u, d: 4, f: 1, ka: u, kb: u, l: u }],
  [longestNid, 'p', X0, 900, Z0, 3.14, 4.99, 7.5, { r: u, k: 1, f: 1 }],
  ['c-16777215', 'v', X0, 900, Z0, 3.14, 2, 9, { k: 1 }],
];
const vRefused = liveEntities.filter(v => { const r = relayedLive(v); return !r || JSON.stringify(r) !== JSON.stringify(v); });
put('S3', pr(vRefused.length === 0), 'PROVED', 'street car, person and cow, with the longest extra, pass whole through the room');

const marksMax = 31 + 200 * 32;
const shapes = [[], [0, u, u], [0, 0, 0, u], [0, u, u, u]].map(k => [longestNid, 'cg160', 0xffffff, 1, 1, ...n12, marksMax, ...n3, ...k]);
const shapesRefused = shapes.filter(c => { const r = relayedCar(c); return !r || r[17] !== marksMax || r[5] !== n12[0] || r.length !== c.length; });
put('S4', pr(shapesRefused.length === 0), 'PROVED', `the four shapes of the player's car pass through the room, marks ${marksMax} and position uncut`);

const s = newRoom(), a = s.enter(), b = s.enter();
const relay = (from, to, m, t) => { to.take(); s.say(from, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev: [m] }); return to.take().find(x => x.t === t); };
s.say(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-1', 'gol', 0, 0, 0, ...Array(16).fill(0)]] });

s.say(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0] });
const punchMax = 34 + 1 * 26;
const h = relay(b, a, { t: 'h', a: 1, d: punchMax, x: 3, z: -3 }, 'h');
put('S5', pr(h && h.d === punchMax && h.x === 3 && h.z === -3), 'PROVED', `a punch (up to ${punchMax}) and a shot (55) on a friend pass the 60 and 6 cuts unchanged`);

const SHOT = +cst(read('blood/jogo/alvo.blood'), /const TIRO_NA_LATA: f32 = ([\d.]+)/)[1];
const dd = [0.07, SHOT, 0.035].map(d => relay(b, a, { t: 'd', id: 's9-1', d }, 'd')?.d);
put('S6', pr(dd.join() === [0.07, SHOT, 0.035].join()), 'PROVED', `the three shot damages (${dd.join(', ')}) stay below the 0.2 cut`);

const bt = (() => { a.take(); s.say(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev: [{ t: 'bt', id: 's9-1', j: [1, 1, 0, 0, 100] }] }); return a.take().find(x => x.t === 'bt'); })();
const vMax = Math.max(...[...fleet.matchAll(/Ficha \{ v: ([\d.]+)/g)].map(m => +m[1]));
put('S7', bt && bt.j[4] < 100 ? 'REFUTED' : 'PROVED', 'REFUTED', `the room cuts the crash force to ${bt?.j[4]}, but two cars head-on (v up to ${vMax} m/s each) reach ${2 * vMax}; prova_protocolo_tests.blood shows vn > 60 in the real trombada`);

const pf = (() => { s.say(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], v: [['s9-7', 'p', 0, 0, 0, 0, 0, 0, { r: 1, k: 0 }]] }); return relay(b, a, { t: 'pf', id: 's9-7', d: 90, x: 9, z: -9 }, 'pf'); })();
put('S8', pr(pf && pf.d === 90 && pf.x === 9), 'PROVED', "'pf' with the largest fixed damage (90) and the explosion push (9) passes uncut");

const m24 = relay(a, b, { t: 'm', h: 24, c: 1 }, 'm');
put('S9', pr(m24 && m24.h === 24), 'PROVED', 'an hour rounded to 24 still passes through the room');

const smallest = '{"t":"k","por":0}'.length;
const fits = Math.floor(4000 / (smallest + 1)) + 1;
a.take(); const ev = Array.from({ length: 41 }, () => ({ t: 's', p: [0, 0, 0, 0, 0, 0] }));
s.say(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev });
const arrived = a.take().filter(x => x.t === 's').length;
put('S10', arrived < 41 ? 'LATENT' : 'PROVED', 'LATENT', `the room relays ${arrived} of 41 events; the game gathers up to ${fits} in one message, but it would take more than 40 in ~66 ms`);

const limits = [/n > (\d+) \{ continue \}/g].flatMap(re => [...net.matchAll(re)].map(m => +m[1]));
const nLive = Math.max(...limits) + 1, readCount = limit(cst(update, /fn Room\.take_street[\s\S]*?min\(j\.count\(list\), (\w+)\)/)[1]);
put('S11', pr(nLive <= readCount), 'PROVED', `the game sends at most ${nLive} live entities per message and the room reads ${readCount}`);

const s2 = newRoom(), c1 = s2.enter();
const ids = Array.from({ length: 401 }, (_, k) => `c-${k + 1}`);
for (const chunk of [ids.slice(0, 400), ids.slice(400)]) s2.say(c1, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], v: chunk.map(id => [id, 'v', 0, 0, 0, 0, 0, 0, { k: 1 }]) });
s2.say(c1, { t: 'e', ms: 2, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], r: ids });
const left = [...s2.room.vivos.keys()];
const rRead = limit(cst(update, /fn Room\.take_gone[\s\S]*?min\(j\.count\(list\), (\w+)\)/)[1]);
put('S12', left.length > 0 ? 'LATENT' : 'PROVED', 'LATENT', `of 401 live entities the owner says are gone, the room reads ${rRead}, forgets ${401 - left.length} and ${left.length} (${left[0]}) stays as a ghost; tirei has no ceiling while playing alone in the room`);

const N = 11, nid = longestNid.length + 2;
const streetCar = 2 + nid + 3 + 10 + 15 * (N + 1) + 5 + JSON.stringify(liveEntities[0].at(-1)).length;
const streetPerson = 2 + nid + 6 + 6 * (N + 1) + JSON.stringify(liveEntities[1].at(-1)).length;
const streetCow = 2 + nid + 6 + 6 * (N + 1) + 8;
const ownCar = 2 + nid + 10 + 10 + 4 + 15 * (N + 1) + 5 + 3 * 11;
const p = 200 + 6 * ownCar + 4000 + 200;
const ceiling = p + 301 * streetCar + 80 * streetPerson + 15 * streetCow;
const LIM = Number(cst(room, /LONGEST_MESSAGE: u32 = ([\d_]+)/)[1].replaceAll('_', ''));
const closed = (() => { const s3 = newRoom(), w = s3.enter(); s3.say(w, 'x'.repeat(LIM + 1)); return w.closed; })();
put('S13', pr(ceiling < LIM && closed === 1009), 'PROVED', `without the 'r' list, the game's largest message has ${ceiling} letters, below the ${LIM} at which the room closes (1009)`);

const s4 = newRoom(), [his, other] = [s4.enter(), s4.enter()]; other.take();
s4.say(his, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-1', 'gol', 0, 1, 0, ...Array(16).fill(0)]] });
const relayed = other.take().find(m => m.t === 'e').c[0][3];
put('M1b', relayed === 1 ? 'PROVED' : 'LATENT', 'LATENT', `a car with dirige 1 from someone who says they are outside it reaches the others with dirige ${relayed}: the room zeroes c[3] in the same array that goes in the message; the game does not send that`);

const sessOf = draw => draw % Number(mod24) + +offset;
const drawPair = [0, Number(mod24)], pairs = 6 * 5 / 2, odds = pairs / Number(mod24);
put('S14', drawPair[1] <= 0xFFFFFFFF && sessOf(drawPair[0]) === sessOf(drawPair[1]) ? 'LATENT' : 'PROVED', 'LATENT', `draws ${drawPair.join(' and ')} give the same session ${sessOf(0)}; in a full room the odds of two pages colliding are ${pairs}/${Number(mod24)} = ${odds.toExponential(1)}`);

finish(L);
