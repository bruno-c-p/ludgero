export const FORMATO = 2, REPETICOES = 5, ALFA = .01;
const MINIMO = { p50: 1, p95: 20, p99: 100 };

export function percentil(valores, p) {
  if (valores.length < MINIMO[p]) return null;
  const l = [...valores].sort((a, b) => a - b); return l[Math.ceil(+p.slice(1) / 100 * l.length) - 1];
}

export function faixa(valores) {
  if (!valores.length || valores.includes(null)) return null;
  const l = [...valores].sort((a, b) => a - b), m = l.length >> 1;
  return { meio: l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2, de: l[0], ate: l.at(-1) };
}

export const METRICAS = {
  p50: c => percentil(c.intervalos, 'p50'), p95: c => percentil(c.intervalos, 'p95'), p99: c => percentil(c.intervalos, 'p99'),
  'processador p50': c => percentil(c.processador, 'p50'), 'espera da placa p50': c => c.ritmo === 'livre' ? percentil(c.intervalos.map((q, i) => q - c.processador[i]), 'p50') : null, 'processo da placa': c => c.processoDaPlaca,
};
export const MEMORIA = { js: 'JavaScript', wasm: 'WebAssembly', pagina: 'processo da página', placa: 'processo da placa' };

export function limite(cena, telaVazia) {
  const quadro = percentil(cena.intervalos, 'p50');
  if (cena.ritmo === 'tela' && quadro <= telaVazia * 1.1) return 'tela';
  return percentil(cena.processador, 'p50') >= quadro / 2 ? 'processador' : 'placa';
}

export function valorP(a, b) {
  const todos = [...a, ...b].sort((x, y) => x - y), posto = v => (todos.indexOf(v) + todos.lastIndexOf(v)) / 2 + 1;
  const postos = [...a, ...b].map(posto), espera = a.length * (todos.length + 1) / 2, longe = Math.abs(postos.slice(0, a.length).reduce((s, x) => s + x, 0) - espera) - 1e-9;
  let formas = new Map([['0 0', 1]]);
  for (const p of postos) {
    const novas = new Map(formas);
    for (const [k, n] of formas) { const [q, s] = k.split(' ').map(Number); if (q < a.length) { const c = `${q + 1} ${s + p}`; novas.set(c, (novas.get(c) || 0) + n); } }
    formas = novas;
  }
  let total = 0, extremos = 0;
  for (const [k, n] of formas) { const [q, s] = k.split(' ').map(Number); if (q === a.length) { total += n; if (Math.abs(s - espera) >= longe) extremos += n; } }
  return extremos / total;
}

const planas = (o, antes = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? planas(v, `${antes}${k}.`) : [[antes + k, v]]);
const pintada = m => [...new Set(m.repeticoes.flatMap(r => Object.values(r.cenas).map(c => `tela ${c.tela}, cena ${c.cena}`)))].sort().join(' e ');

export function incompatibilidades(a, b) {
  if (a.formato !== FORMATO || b.formato !== FORMATO) return [['formato', a.formato, b.formato]];
  const A = new Map(planas({ ambiente: a.ambiente, ajuste: a.ajuste })), B = new Map(planas({ ambiente: b.ambiente, ajuste: b.ajuste }));
  const fora = [...new Set([...A.keys(), ...B.keys()])].filter(k => A.get(k) !== B.get(k)).map(k => [k, A.get(k), B.get(k)]);
  if (pintada(a) !== pintada(b)) fora.push(['resolução pintada', pintada(a), pintada(b)]);
  return fora;
}

export function ressalvas(a, b) {
  const l = [];
  if (a.rodada.id !== b.rodada.id) l.push('as medidas são de rodadas separadas, sem alternar os commits');
  for (const [lado, m] of [['A', a], ['B', b]]) {
    if (m.ambiente.simulada) l.push(`${lado}: a placa é simulada no processador`);
    if (m.repeticoes.length < REPETICOES) l.push(`${lado}: ${m.repeticoes.length} de ${REPETICOES} repetições`);
    const conta = f => m.repeticoes.filter(f).length, falhas = conta(r => r.falhas.length), disputadas = conta(r => r.disputada);
    if (falhas) l.push(`${lado}: ${falhas} repetições com falha`);
    if (disputadas) l.push(`${lado}: ${disputadas} repetições com a máquina ocupada`);
  }
  return l;
}

function compara_(x, y, preso) {
  const a = faixa(x), b = faixa(y); if (!a || !b) return { a, b, muda: null, p: null, veredito: 'não medido' };
  const p = valorP(x, y); return { a, b, muda: b.meio / a.meio - 1, p, veredito: preso || (p >= ALFA ? 'sem diferença medida' : b.meio < a.meio ? 'mais rápido' : 'mais lento') };
}

export function compara(a, b) {
  const incompativel = incompatibilidades(a, b); if (incompativel.length) return { incompativel };
  const avisos = ressalvas(a, b), preso = avisos.length ? 'inconclusivo' : '', linhas = [];
  linhas.push({ parte: 'abertura', cena: '', metrica: 'aberto', ...compara_(...[a, b].map(m => m.repeticoes.filter(r => r.abertura).map(r => r.abertura.quando.aberto)), preso) });
  for (const cena of new Set([a, b].flatMap(m => m.repeticoes.flatMap(r => Object.keys(r.cenas))))) {
    const lados = [a, b].map(m => m.repeticoes.map(r => [r.cenas[cena], r.telaVazia]).filter(([c]) => c));
    for (const [metrica, f] of Object.entries(METRICAS)) {
      const naTela = /^p\d/.test(metrica) && lados.flat().every(([c, vazia]) => c.ritmo === 'tela' && f(c) <= vazia * 1.1);
      linhas.push({ parte: 'execução', cena, metrica, ...compara_(...lados.map(l => l.map(([c]) => f(c))), preso || (naTela ? 'preso à tela' : '')) });
    }
  }
  for (const [k, metrica] of Object.entries(MEMORIA)) linhas.push({ parte: 'memória', cena: '', metrica, ...compara_(...[a, b].map(m => m.repeticoes.filter(r => r.memoria?.fim).map(r => r.memoria.fim[k])), preso) });
  return { incompativel, avisos, linhas };
}
