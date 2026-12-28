const num = (a, b) => v => typeof v === 'number' && v >= a && v <= b ? v : undefined, inteiro = (a, b) => v => Number.isInteger(v) ? num(a, b)(v) : undefined;
const campos = c => v => { if (!v || typeof v !== 'object' || Array.isArray(v)) return; const o = {}; for (const k in c) { const x = Object.hasOwn(v, k) ? c[k](v[k]) : undefined; if (x !== undefined) o[k] = x; } return Object.keys(o).length ? o : undefined; };
const volume = num(0, 1), ACEITA = {
  opt: campos({ q: inteiro(0, 2), sens: num(.3, 2.5), vol: volume, inv: inteiro(0, 1), grau: inteiro(0, 5000) }),
  som: campos({ geral: volume, veic: volume, amb: volume, gente: volume, menu: volume, mudo: inteiro(0, 1) }),
  av: inteiro(0, 14),
  nome: v => typeof v === 'string' && v.length <= 16 && !/[\p{C}<>]/u.test(v) && v.trim() ? v.trim() : undefined,
};

export function recebe(hash, guarda) {
  const m = /^#mudanca=(.{1,2000})$/.exec(hash), feitas = []; if (!m) return feitas;
  let d; try { d = JSON.parse(decodeURIComponent(m[1])); } catch { return feitas; } if (!d || typeof d !== 'object') return feitas;
  for (const k in ACEITA) { const v = Object.hasOwn(d, k) ? ACEITA[k](d[k]) : undefined; try { if (v !== undefined && guarda.getItem('gtasl_' + k) === null) { guarda.setItem('gtasl_' + k, JSON.stringify(v)); feitas.push(k); } } catch { } }
  return feitas;
}

if (typeof location !== 'undefined' && location.hash.startsWith('#mudanca=')) {
  try { recebe(location.hash, localStorage); } catch { }
  history.replaceState(null, '', location.pathname + location.search);
}
