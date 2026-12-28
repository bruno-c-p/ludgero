// Um pré-processador de GLSL ES 3.00 que basta para os programas do jogo, e o que se lê das declarações de uniforme.

/** As linhas ativas do texto `src`, com as macros já trocadas. `defs`: { NOME: valor } postas logo depois da primeira linha, como ponte.js faz. */
export function prepara(src, defs = {}) {
  const linhas = src.replace(/\\\r?\n/g, ' ').split('\n');
  const macros = new Map(Object.entries(defs).map(([k, v]) => [k, { corpo: String(v) }]));
  const pilha = []; // { ativo, ja, pai }
  const ativo = () => pilha.every(x => x.ativo);
  const out = [];
  for (const cru of linhas) {
    const l = cru.replace(/\/\/.*$/, '');
    const m = /^\s*#\s*(\w+)\s*(.*)$/.exec(l);
    if (!m) { if (ativo()) out.push(expande(l, macros)); continue; }
    const [, d, resto] = m;
    if (d === 'ifdef' || d === 'ifndef') { const v = macros.has(resto.trim()) === (d === 'ifdef'); pilha.push({ ativo: v, ja: v }); }
    else if (d === 'if') { const v = ativo() && avalia(resto, macros); pilha.push({ ativo: v, ja: v }); }
    else if (d === 'elif') { const t = pilha.at(-1); const pai = pilha.slice(0, -1).every(x => x.ativo); t.ativo = !t.ja && pai && avalia(resto, macros); t.ja ||= t.ativo; }
    else if (d === 'else') { const t = pilha.at(-1); t.ativo = !t.ja; t.ja = true; }
    else if (d === 'endif') pilha.pop();
    else if (!ativo()) continue;
    else if (d === 'define') {
      const f = /^(\w+)\(([^)]*)\)\s?(.*)$/.exec(resto);
      if (f) macros.set(f[1], { params: f[2].split(',').map(s => s.trim()).filter(Boolean), corpo: f[3] });
      else { const o = /^(\w+)\s*(.*)$/.exec(resto); macros.set(o[1], { corpo: o[2] }); }
    } else if (d === 'undef') macros.delete(resto.trim());
    else if (d === 'version' || d === 'extension' || d === 'pragma' || d === 'line') out.push('');
    else if (d === 'error') out.push('#error ' + resto);
  }
  return out.join('\n');
}

function avalia(expr, macros) {
  let e = expr.replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g, (_, a, b) => macros.has(a || b) ? '1' : '0');
  e = e.replace(/\b[A-Za-z_]\w*\b/g, n => { const m = macros.get(n); const v = m && !m.params ? Number(m.corpo) : NaN; return Number.isFinite(v) ? String(v) : '0'; });
  if (!/^[\s\d!&|()<>=+\-*/.]*$/.test(e)) throw new Error('#if que não sei ler: ' + expr);
  return !!Function(`return (${e});`)();
}

function expande(l, macros, fundo = 0) {
  if (fundo > 12 || !macros.size) return l;
  let mudou = false;
  let r = '', copiado = 0;
  const id = /[A-Za-z_]\w*/g;
  for (let x; (x = id.exec(l));) {
    const i = x.index;
    if (i > 0 && /\d/.test(l[i - 1])) continue; // 1e5, 2u: letra de número
    const n = x[0], mac = macros.get(n);
    if (!mac) continue;
    if (!mac.params) { r += l.slice(copiado, i) + mac.corpo; copiado = id.lastIndex; mudou = true; continue; }
    let j = i + n.length; while (l[j] === ' ') j++;
    if (l[j] !== '(') continue;
    r += l.slice(copiado, i);
    let q = 1, k = j + 1; const args = []; let de = k;
    for (; k < l.length && q; k++) { if (l[k] === '(') q++; else if (l[k] === ')') { if (!--q) { args.push(l.slice(de, k)); break; } } else if (l[k] === ',' && q === 1) { args.push(l.slice(de, k)); de = k + 1; } }
    let corpo = mac.corpo;
    mac.params.forEach((p, a) => { corpo = corpo.replace(new RegExp(`\\b${p}\\b`, 'g'), (args[a] ?? '').trim()); });
    r += corpo; copiado = id.lastIndex = k + 1; mudou = true;
  }
  return mudou ? expande(r + l.slice(copiado), macros, fundo + 1) : l;
}

const PADRAO = {
  v: { float: 'highp', int: 'highp', sampler2D: 'lowp', samplerCube: 'lowp' },
  f: { int: 'mediump', sampler2D: 'lowp', samplerCube: 'lowp' },
};
/** O tipo de base que dá a precisão de um tipo. */
const base = t => /^(vec[234]|mat[234](x[234])?|float)$/.test(t) ? 'float' : /^(ivec[234]|uvec[234]|int|uint)$/.test(t) ? 'int' : t;
export const ehAmostra = t => /sampler/.test(t);
export const alvoDe = t => /Array/.test(t) ? 0x8C1A : /3D/.test(t) ? 0x806F : /Cube/.test(t) ? 0x8513 : 0x0DE1;
/** Quantos vetores de 4 um uniforme ocupa, sem arrumação (o pior caso). */
export const vetores = (t, n) => (/^mat4/.test(t) ? 4 : /^mat3/.test(t) ? 3 : /^mat2/.test(t) ? 2 : ehAmostra(t) ? 0 : 1) * n;

/** Os uniformes do texto já preparado `s`, do estágio `e` ('v' ou 'f'): [{ nome, tipo, prec, n, usado }]. */
export function uniformes(s, e) {
  const prec = [], l = [];
  for (const m of s.matchAll(/\bprecision\s+(highp|mediump|lowp)\s+(\w+)\s*;/g)) prec.push({ at: m.index, p: m[1], t: m[2] });
  const sem = s.replace(/\buniform\s+[^;{]+;/g, ' ');
  for (const m of s.matchAll(/\buniform\s+(?:(highp|mediump|lowp)\s+)?(\w+)\s+([^;{]+);/g)) {
    const [, p, tipo, nomes] = m;
    for (const x of nomes.split(',')) {
      const d = /^\s*(\w+)\s*(?:\[\s*([^\]]+)\s*\])?\s*$/.exec(x);
      if (!d) throw new Error('uniforme que não sei ler: ' + x);
      const b = base(tipo), dado = prec.filter(q => q.at < m.index && q.t === b).at(-1)?.p;
      const n = d[2] === undefined ? 1 : Number(Function(`return (${d[2]});`)());
      l.push({ nome: d[1], tipo, prec: p || dado || PADRAO[e][b] || null, n, usado: new RegExp(`\\b${d[1]}\\b`).test(sem) });
    }
  }
  return l;
}

/** Os dois estágios de um programa, preparados com `defs`. */
export function programa({ v, f }, defs) {
  const pv = prepara(v, defs), pf = prepara(f, defs);
  return { pv, pf, uv: uniformes(pv, 'v'), uf: uniformes(pf, 'f') };
}

/** O que ponte.js põe depois da primeira linha (pedePrograma), para cada aparelho. */
export const APARELHOS = {
  computador: { CONTRARIO: 1 },
  computador_sem_recorte: { CONTRARIO: 0 },
  celular: { CONTRARIO: 1, CELULAR: '' },
  celular_fraco: { CONTRARIO: 1, CELULAR: '', FRACO: '' },
  fraco_sem_celular: { CONTRARIO: 0, FRACO: '' },
};
