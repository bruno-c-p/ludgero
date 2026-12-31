// A placa Mali (muito Xiaomi, Samsung e Motorola) recusa tabela escrita dentro do programa: "const vec3 T[31]=vec3[31](...)" dá "S0032: no default precision defined for
// variable", porque o navegador tira do texto a linha que diz a precisão, e a lista entre parênteses não tem onde repetir. Quase todo material do jogo tem uma dessas.
// As de int ficam: inteiro tem precisão de nascença, e os números delas cabem nela. As de uint não cabem.
const COMPONENTS = { float: 1, uint: 1, vec2: 2, vec3: 3, vec4: 4 };
const TABLE_START = /\bconst\s+(?:(?:highp|mediump|lowp)\s+)?(float|uint|vec[234])\s+(\w+)\s*\[\d*\]\s*=\s*\1\s*\[\d*\]\s*\(/g;
const closingParen = (s, i) => { for (let n = 1; i < s.length; i++) if (s[i] === '(') n++; else if (s[i] === ')' && !--n) return i; return -1; };
const splitArguments = s => { const l = []; let n = 0, start = 0; for (let i = 0; i < s.length; i++) if (s[i] === '(') n++; else if (s[i] === ')') n--; else if (s[i] === ',' && !n) { l.push(s.slice(start, i)); start = i + 1; } l.push(s.slice(start)); return l.map(x => x.trim()); };
const parseNumber = x => /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?[uf]?$/i.test(x) ? parseFloat(x) : NaN;
const parseRow = (x, n) => { if (n === 1) return [parseNumber(x)]; const m = /^vec([234])\s*\(([\s\S]*)\)$/.exec(x); if (!m || +m[1] !== n) return [NaN]; const v = splitArguments(m[2]).map(parseNumber); return v.length === 1 ? Array(n).fill(v[0]) : v.length === n ? v : [NaN]; };

export function extractTables(f) {
  const T = [];
  for (let m; TABLE_START.lastIndex = T.pula || 0, m = TABLE_START.exec(f);) {
    const [, type, name] = m, n = COMPONENTS[type], start = m.index + m[0].length, end = closingParen(f, start), statementEnd = f.indexOf(';', end), v = end < 0 ? [NaN] : splitArguments(f.slice(start, end)).flatMap(x => parseRow(x, n));
    if (v.some(Number.isNaN) || f.slice(end + 1, statementEnd).trim()) { T.pula = start; continue; }
    const uniformName = `tab_${name}`, uniformType = type === 'uint' ? 'uvec4' : n === 1 ? 'vec4' : type; while (n === 1 && v.length % 4) v.push(0);
    f = f.slice(0, m.index) + f.slice(statementEnd + 1);
    for (let r = new RegExp(`\\b${name}\\s*\\[`, 'g'), x; x = r.exec(f);) {
      const a = x.index + x[0].length; let b = a, q = 1; for (; b < f.length; b++) if (f[b] === '[') q++; else if (f[b] === ']' && !--q) break;
      const i = f.slice(a, b), replacement = n === 1 ? `${uniformName}[int(${i})>>2][int(${i})&3]` : `${uniformName}[${i}]`; f = f.slice(0, x.index) + replacement + f.slice(b + 1); r.lastIndex = x.index + replacement.length;
    }
    T.push({ nome: uniformName, tipo: uniformType, n: n === 1 ? 4 : n, v });
  }
  if (!T.length) return [f, T];
  const p = f.indexOf('\n') + 1; // o #version tem que ser a primeira linha
  return [f.slice(0, p) + T.map(t => `uniform highp ${t.tipo} ${t.nome}[${t.v.length / t.n}];`).join('') + '\n' + f.slice(p), T];
}
export function uploadTables(gl, p, T) {
  const previousProgram = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(p);
  for (const { nome: name, tipo: type, n, v } of T) { const l = gl.getUniformLocation(p, name); if (l) type === 'uvec4' ? gl.uniform4uiv(l, v) : gl[`uniform${n}fv`](l, v); }
  gl.useProgram(previousProgram);
}
