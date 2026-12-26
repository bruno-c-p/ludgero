// Cada pacote (game/blood/pac) e cada gêmeo em Brotli (.b.bin) tem o mesmo conteúdo dos arquivos soltos?
// Uso: node tests/blood/pacotes.mjs. Sai com erro se um deles diferir, faltar ou sobrar: aí rode pipeline/blood/versao.mjs.
import fs from 'fs'; import path from 'path'; import { brotliDecompressSync, gunzipSync } from 'zlib';
const RAIZ = path.resolve(import.meta.dirname, '../../game'), B = RAIZ + '/blood/', { CEDO, CEDO_CELULAR, CEDO_COMPUTADOR } = await import(B + 'somas.js');
const abre = d => { if (d[0] !== 31 || d[1] !== 139) return d; try { return gunzipSync(d); } catch { return d; } };
const parte = d => { const n = d.readUInt32LE(0), l = []; let o = 4 + 4 * n; for (let i = 0; i < n; i++) { const t = d.readUInt32LE(4 + 4 * i); l.push(d.subarray(o, o + t)); o += t; } return [l, o === d.length]; };
let pac = 0, gem = 0, ruim = 0, soltos = 0; const usados = new Set();
for (const [L, T] of [['D', CEDO], ['L', CEDO_CELULAR], ['P', CEDO_COMPUTADOR]]) T.forEach((x, g) => x && x.split(';').forEach((t, i) => {
  const l = t.split('|'), orig = l.map(u => fs.readFileSync(B + u));
  if (l.length === 1) { soltos++; const b = B + l[0].replace(/\.(bin|json)$/, '.b.bin'); if (b !== B + l[0] && fs.existsSync(b)) { gem++; usados.add(path.resolve(b)); if (!abre(brotliDecompressSync(fs.readFileSync(b))).equals(abre(orig[0]))) { ruim++; console.log('difere', b); } } return; }
  const nome = `${B}pac/${L}${g}.${i}`; for (const e of ['.bin', '.b.bin']) { if (!fs.existsSync(nome + e)) { if (e === '.bin') { ruim++; console.log('falta', nome); } continue; } usados.add(path.resolve(nome + e)); const d = fs.readFileSync(nome + e), [p, fim] = parte(e === '.bin' ? d : brotliDecompressSync(d)); e === '.bin' ? pac++ : gem++; if (!fim || p.length !== l.length || p.some((q, k) => e === '.bin' ? !q.equals(orig[k]) : !abre(q).equals(abre(orig[k])))) { ruim++; console.log('difere', nome + e); } }
}));
const todos = fs.readdirSync(RAIZ, { recursive: true }).filter(f => /\.b\.bin$/.test(f) || /blood\/pac\/.*\.bin$/.test(f)).map(f => path.join(RAIZ, f));
const orfaos = todos.filter(f => !usados.has(f)); for (const f of orfaos) console.log('sobra', f);
console.log({ pacotes: pac, gemeos: gem, soltos, ruim, orfaos: orfaos.length }); process.exit(ruim || orfaos.length || !pac ? 1 : 0);
