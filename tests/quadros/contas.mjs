export const FORMAT = 2, RUNS = 5, ALPHA = .01;
const MINIMUM = { p50: 1, p95: 20, p99: 100 };

export function percentile(values, p) {
  if (values.length < MINIMUM[p]) return null;
  const l = [...values].sort((a, b) => a - b); return l[Math.ceil(+p.slice(1) / 100 * l.length) - 1];
}

export function range(values) {
  if (!values.length || values.includes(null)) return null;
  const l = [...values].sort((a, b) => a - b), m = l.length >> 1;
  return { meio: l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2, de: l[0], ate: l.at(-1) };
}

export const METRICS = {
  p50: c => percentile(c.intervalos, 'p50'), p95: c => percentile(c.intervalos, 'p95'), p99: c => percentile(c.intervalos, 'p99'),
  'CPU p50': c => percentile(c.processador, 'p50'), 'GPU wait p50': c => c.ritmo === 'livre' ? percentile(c.intervalos.map((q, i) => q - c.processador[i]), 'p50') : null, 'GPU process': c => c.processoDaPlaca,
};
export const MEMORY = { js: 'JavaScript', wasm: 'WebAssembly', pagina: 'page process', placa: 'GPU process' };

export function limitOf(scene, emptyScreen) {
  const frame = percentile(scene.intervalos, 'p50');
  if (scene.ritmo === 'tela' && frame <= emptyScreen * 1.1) return 'display';
  return percentile(scene.processador, 'p50') >= frame / 2 ? 'CPU' : 'GPU';
}

export function pValue(a, b) {
  const all = [...a, ...b].sort((x, y) => x - y), rank = v => (all.indexOf(v) + all.lastIndexOf(v)) / 2 + 1;
  const ranks = [...a, ...b].map(rank), expected = a.length * (all.length + 1) / 2, distance = Math.abs(ranks.slice(0, a.length).reduce((s, x) => s + x, 0) - expected) - 1e-9;
  let ways = new Map([['0 0', 1]]);
  for (const p of ranks) {
    const next = new Map(ways);
    for (const [k, n] of ways) { const [q, s] = k.split(' ').map(Number); if (q < a.length) { const c = `${q + 1} ${s + p}`; next.set(c, (next.get(c) || 0) + n); } }
    ways = next;
  }
  let total = 0, extremes = 0;
  for (const [k, n] of ways) { const [q, s] = k.split(' ').map(Number); if (q === a.length) { total += n; if (Math.abs(s - expected) >= distance) extremes += n; } }
  return extremes / total;
}

const flatten = (o, prefix = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[prefix + k, v]]);
const painted = m => [...new Set(m.repeticoes.flatMap(r => Object.values(r.cenas).map(c => `screen ${c.tela}, scene ${c.cena}`)))].sort().join(' e ');

export function incompatibilities(a, b) {
  if (a.formato !== FORMAT || b.formato !== FORMAT) return [['formato', a.formato, b.formato]];
  const A = new Map(flatten({ ambiente: a.ambiente, ajuste: a.ajuste })), B = new Map(flatten({ ambiente: b.ambiente, ajuste: b.ajuste }));
  const different = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).map(k => [k, A.get(k), B.get(k)]);
  if (painted(a) !== painted(b)) different.push(['painted resolution', painted(a), painted(b)]);
  return different;
}

export function caveats(a, b) {
  const l = [];
  if (a.rodada.id !== b.rodada.id) l.push('the measurements come from separate sessions, without alternating the commits');
  for (const [side, m] of [['A', a], ['B', b]]) {
    if (m.ambiente.simulada) l.push(`${side}: the GPU is simulated on the CPU`);
    if (m.repeticoes.length < RUNS) l.push(`${side}: ${m.repeticoes.length} of ${RUNS} runs`);
    const count = f => m.repeticoes.filter(f).length, failures = count(r => r.falhas.length), contended = count(r => r.disputada);
    if (failures) l.push(`${side}: ${failures} failed runs`);
    if (contended) l.push(`${side}: ${contended} runs with the machine busy`);
  }
  return l;
}

function compareValues(x, y, forced) {
  const a = range(x), b = range(y); if (!a || !b) return { a, b, muda: null, p: null, veredito: 'not measured' };
  const p = pValue(x, y); return { a, b, muda: b.meio / a.meio - 1, p, veredito: forced || (p >= ALPHA ? 'no measured difference' : b.meio < a.meio ? 'faster' : 'slower') };
}

export function compare(a, b) {
  const incompativel = incompatibilities(a, b); if (incompativel.length) return { incompativel };
  const avisos = caveats(a, b), forced = avisos.length ? 'inconclusive' : '', linhas = [];
  linhas.push({ parte: 'startup', cena: '', metrica: 'open', ...compareValues(...[a, b].map(m => m.repeticoes.filter(r => r.abertura).map(r => r.abertura.quando.aberto)), forced) });
  for (const scene of new Set([a, b].flatMap(m => m.repeticoes.flatMap(r => Object.keys(r.cenas))))) {
    const sides = [a, b].map(m => m.repeticoes.map(r => [r.cenas[scene], r.telaVazia]).filter(([c]) => c));
    for (const [metric, f] of Object.entries(METRICS)) {
      const onDisplay = /^p\d/.test(metric) && sides.flat().every(([c, empty]) => c.ritmo === 'tela' && f(c) <= empty * 1.1);
      linhas.push({ parte: 'execution', cena: scene, metrica: metric, ...compareValues(...sides.map(l => l.map(([c]) => f(c))), forced || (onDisplay ? 'held to the display' : '')) });
    }
  }
  for (const [k, metric] of Object.entries(MEMORY)) linhas.push({ parte: 'memory', cena: '', metrica: metric, ...compareValues(...[a, b].map(m => m.repeticoes.filter(r => r.memoria?.fim).map(r => r.memoria.fim[k])), forced) });
  return { incompativel, avisos, linhas };
}
