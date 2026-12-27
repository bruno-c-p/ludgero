// A placa Mali (muito Xiaomi, Samsung e Motorola) recusa tabela escrita dentro do programa: "const vec3 T[31]=vec3[31](...)" dá "S0032: no default precision defined for
// variable", porque o navegador tira do texto a linha que diz a precisão, e a lista entre parênteses não tem onde repetir. Quase todo material do jogo tem uma dessas.
// Aqui cada tabela sai do texto e vira um uniforme com os mesmos números, posto uma vez, quando o programa fica pronto. Número solto vai de quatro em quatro.
// As de int ficam: inteiro tem precisão de nascença, e os números delas cabem nela. As de uint não cabem.
const CADA = { float: 1, uint: 1, vec2: 2, vec3: 3, vec4: 4 };
const ABRE = /\bconst\s+(?:(?:highp|mediump|lowp)\s+)?(float|uint|vec[234])\s+(\w+)\s*\[\d*\]\s*=\s*\1\s*\[\d*\]\s*\(/g;
/** Onde fecha o parêntese aberto logo antes de `i`. */
const fecha = (s, i) => { for (let n = 1; i < s.length; i++) if (s[i] === '(') n++; else if (s[i] === ')' && !--n) return i; return -1; };
/** As partes de uma lista, separadas pelas vírgulas de fora. */
const partes = s => { const l = []; let n = 0, de = 0; for (let i = 0; i < s.length; i++) if (s[i] === '(') n++; else if (s[i] === ')') n--; else if (s[i] === ',' && !n) { l.push(s.slice(de, i)); de = i + 1; } l.push(s.slice(de)); return l.map(x => x.trim()); };
const numero = x => /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?[uf]?$/i.test(x) ? parseFloat(x) : NaN;
/** Os números de uma linha da tabela: "2.4", "vec3(.195)" ou "vec2(1.,2.)". */
const linha = (x, n) => { if (n === 1) return [numero(x)]; const m = /^vec([234])\s*\(([\s\S]*)\)$/.exec(x); if (!m || +m[1] !== n) return [NaN]; const v = partes(m[2]).map(numero); return v.length === 1 ? Array(n).fill(v[0]) : v.length === n ? v : [NaN]; };

/** Tira as tabelas do texto `f`. Devolve [texto, tabelas]; tabela que não é só de números fica onde está. */
export function tiraTabelas(f) {
  const T = [];
  for (let m; ABRE.lastIndex = T.pula || 0, m = ABRE.exec(f);) {
    const [, tipo, nome] = m, n = CADA[tipo], de = m.index + m[0].length, ate = fecha(f, de), fim = f.indexOf(';', ate), v = ate < 0 ? [NaN] : partes(f.slice(de, ate)).flatMap(x => linha(x, n));
    // depois da lista só pode vir o fim da linha: "const float A[2]=float[2](1.,2.),B=3.;" não é escrito assim em lugar nenhum
    if (v.some(Number.isNaN) || f.slice(ate + 1, fim).trim()) { T.pula = de; continue; }
    const novo = `tab_${nome}`, usa = tipo === 'uint' ? 'uvec4' : n === 1 ? 'vec4' : tipo; while (n === 1 && v.length % 4) v.push(0);
    f = f.slice(0, m.index) + f.slice(fim + 1);
    for (let r = new RegExp(`\\b${nome}\\s*\\[`, 'g'), x; x = r.exec(f);) { // T[i] vira tab_T[i], ou tab_T[i>>2][i&3] quando são quatro por linha
      const a = x.index + x[0].length; let b = a, q = 1; for (; b < f.length; b++) if (f[b] === '[') q++; else if (f[b] === ']' && !--q) break;
      const i = f.slice(a, b), por = n === 1 ? `${novo}[int(${i})>>2][int(${i})&3]` : `${novo}[${i}]`; f = f.slice(0, x.index) + por + f.slice(b + 1); r.lastIndex = x.index + por.length;
    }
    T.push({ nome: novo, tipo: usa, n: n === 1 ? 4 : n, v });
  }
  if (!T.length) return [f, T];
  const p = f.indexOf('\n') + 1; // o #version tem que ser a primeira linha
  return [f.slice(0, p) + T.map(t => `uniform highp ${t.tipo} ${t.nome}[${t.v.length / t.n}];`).join('') + '\n' + f.slice(p), T];
}
/** Põe os números no programa `p`, que já tem que estar pronto. */
export function poeTabelas(gl, p, T) {
  const era = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(p);
  for (const { nome, tipo, n, v } of T) { const l = gl.getUniformLocation(p, nome); if (l) tipo === 'uvec4' ? gl.uniform4uiv(l, v) : gl[`uniform${n}fv`](l, v); }
  gl.useProgram(era);
}
