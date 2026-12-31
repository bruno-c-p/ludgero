// One row per opening of the page: how far loading got, the frame rate and the freezes. The page sends the whole report again each time, and the newest one replaces the others.
// `navegador`, `sistema`, `gpu` and `versao` keep the names the other telemetry uses.
import { detectEnvironment } from '../../game/blood/ambiente.js';
import { isValidEnvironment } from './environment.js';

/** In the order the page reaches them. The report has one time per stage, in milliseconds since navigation, or null for a stage it skipped or did not reach. */
export const STAGES = ['start', 'page', 'compiled', 'created', 'world', 'models', 'city', 'playable'];
const PLAYABLE = STAGES.length - 1, WEEK = 7 * 864e5, MAX_GROUPS = 50, MAX_SETUPS = 5;

const oneOf = (...l) => v => l.includes(v), integer = (a, b) => v => Number.isInteger(v) && v >= a && v <= b, matches = r => v => typeof v === 'string' && r.test(v), nullable = f => v => v === null || f(v);
const exactly = fields => { const names = Object.keys(fields); return d => !!d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).length === names.length && names.every(k => Object.hasOwn(d, k) && fields[k](d[k])); };
const listOf = (n, f) => l => Array.isArray(l) && l.length === n && l.every(f), FLAG = oneOf(0, 1), TIME = integer(0, WEEK), RATE = integer(0, 1000), MS = nullable(v => Number.isFinite(v) && v >= 0 && v <= 60000);
const inOrder = l => { const t = l.filter(x => x !== null); return l[0] !== null && t.every((x, i) => !i || x >= t[i - 1]); };
const isShaped = exactly({
  v: oneOf(1), id: matches(/^[0-9a-f]{32}$/), ms: TIME, versao: matches(/^([0-9a-f]{12})?$/), touch: FLAG, installed: FLAG, gpu: nullable(matches(/^[a-z]{1,16}$/)), model: nullable(matches(/^[a-z0-9 ]{1,32}$/)),
  memory: nullable(oneOf(.25, .5, 1, 2, 4, 8, 16, 32)), stages: l => listOf(STAGES.length, nullable(TIME))(l) && inOrder(l), away: TIME, frozen: FLAG, freezes: nullable(listOf(4, TIME)), lost: oneOf(0, 1, 2), late: FLAG,
  play: nullable(exactly({ q: oneOf(0, 1, 2), scale: integer(1, 100), auto: integer(50, 100), limit: oneOf(0, 30, 60), eased: FLAG, fold: FLAG, seconds: integer(0, 604800), fps: RATE, low: RATE, engine: MS, js: MS, draws: nullable(integer(0, 1e6)), gpu: MS })),
});

/** What to store for a report, or null when any field is off. Browser and system come from the request, because the first report leaves before the page can work them out; the text they come from is not stored. */
export function readVisit(d, userAgent) {
  if (!isShaped(d) || d.gpu !== null && !isValidEnvironment({ gpu: d.gpu })) return null;
  const { v, id, ms, touch, installed, ...rest } = d, { navegador, sistema } = detectEnvironment('', { userAgent, maxTouchPoints: touch ? 5 : 0, standalone: !!installed });
  return { id, ms, data: { ...rest, sec: Math.round(ms / 1000), navegador, sistema } };
}

const quantile = (l, q) => { const v = l.filter(x => x !== null).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(v.length * q))] : null; };
const median = l => quantile(l, .5), seconds = ms => ms === null ? null : Math.round(ms / 100) / 10;
const groupBy = (l, f) => [...Map.groupBy(l, f)].sort((a, b) => b[1].length - a[1].length), tally = l => Object.fromEntries(groupBy(l.filter(x => x !== null), x => x).map(([k, m]) => [k, m.length]));
const lastStage = d => d.stages.findLastIndex(t => t !== null);
/** Time spent getting to stage `i` from the one before it that was reached. */
const spent = (d, i) => d.stages[i] === null ? null : d.stages[i] - (i ? d.stages.slice(0, i).findLast(t => t !== null) : 0);

function summarizeGroup(l) {
  const { navegador, sistema, gpu } = l[0], played = l.filter(d => d.play), stuck = l.filter(d => lastStage(d) < PLAYABLE), ready = l.filter(d => lastStage(d) === PLAYABLE), watched = l.filter(d => d.freezes);
  const freezing = i => { const f = watched.filter(d => d.freezes[i]); return { visits: f.length, count: median(f.map(d => d.freezes[i])), longest: seconds(Math.max(0, ...f.map(d => d.freezes[i + 1]))) }; };
  return {
    navegador, sistema, gpu: gpu ?? 'unknown', visits: l.length, playable: ready.length, away: l.filter(d => d.away >= 1000).length,
    load: ready.length ? { median: seconds(median(ready.map(d => d.stages[PLAYABLE]))), worst: seconds(Math.max(...ready.map(d => d.stages[PLAYABLE]))) } : null,
    stages: Object.fromEntries(STAGES.map((k, i) => [k, l.map(d => spent(d, i)).filter(t => t !== null)]).filter(([, t]) => t.length).map(([k, t]) => [k, { visits: t.length, median: seconds(median(t)), worst: seconds(Math.max(...t)) }])),
    stopped: Object.fromEntries(groupBy(stuck, d => STAGES[lastStage(d)]).map(([k, m]) => [k, { visits: m.length, after: median(m.map(d => d.sec)) }])),
    play: groupBy(played, ({ play: { q, scale, auto, limit, eased, fold } }) => JSON.stringify({ q, scale, auto, limit, eased, fold })).slice(0, MAX_SETUPS).map(([k, m]) => ({ ...JSON.parse(k), visits: m.length, fps: median(m.map(d => d.play.fps)), low: median(m.map(d => d.play.low)), ...Object.fromEntries(['engine', 'js', 'draws', 'gpu'].map(p => [p, median(m.map(d => d.play[p]))])) })),
    freezes: { watched: watched.length, loading: freezing(0), playing: freezing(2), frozenAtLast: l.filter(d => d.frozen).length }, late: l.filter(d => d.late).length, contextLost: l.filter(d => d.lost === 2).length,
    memory: tally(l.map(d => d.memory)), models: tally(l.map(d => d.model)),
  };
}

export const summarizeVisits = l => groupBy(l, d => [d.navegador, d.sistema, d.gpu].join()).slice(0, MAX_GROUPS).map(([, m]) => summarizeGroup(m));
