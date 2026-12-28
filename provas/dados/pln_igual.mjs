// O porte de `planos` em provas/dados/pln.mjs abre todo arquivo PLN1 publicado no mesmo conteúdo que o `desfaz` de game/js/aperto.js (o texto da função é lido do arquivo).
// Sem isto as provas que usam pln.mjs valeriam só para o porte.
// Uso: node provas/dados/pln_igual.mjs [--muta]  (--muta troca um byte da saída do porte num arquivo, para ver a prova falhar)
import fs from 'fs'; import path from 'path'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from './pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const fonte = fs.readFileSync(RAIZ + 'game/js/aperto.js', 'utf8'), desfaz = new Function('return ' + fonte.match(/function desfaz[\s\S]*?\n\}/)[0])();
const js = d => { const b = new Uint8Array(d), n = new DataView(b.buffer, b.byteOffset).getUint32(4, true), L = JSON.parse(Buffer.from(b.subarray(8, 8 + n)).toString()), s = b.slice(8 + n), o = new Uint8Array(s); for (const [i, m, c, w] of L) desfaz(s, o, i, m, c, w); return Buffer.from(o); };
const anda = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? anda(path.join(d, x.name)) : x.name.endsWith('.bin') && !x.name.endsWith('.b.bin') ? [path.join(d, x.name)] : []);
const r = []; let n = 0, primeiro = true;
for (const f of ['game/data', 'game/arv', 'game/blood'].flatMap(d => anda(RAIZ + d))) {
  let d = fs.readFileSync(f); if (d[0] === 31 && d[1] === 139) try { d = gunzipSync(d); } catch { continue; }
  if (d.toString('latin1', 0, 4) !== 'PLN1') continue; n++;
  const a = abre(d).d; if (MUTA && primeiro) { a[a.length >> 1] ^= 1; primeiro = false; }
  if (!a.equals(js(d))) r.push(path.relative(RAIZ, f));
}
const v = r.length ? 'REFUTED' : 'PROVED';
console.log(`${v} K9 o porte abre os ${n} arquivos PLN1 publicados igual ao desfaz de game/js/aperto.js${r.length ? ` (${r.length}: ${r.slice(0, 3).join(', ')}) [esperado PROVED]` : ''}`);
process.exit(r.length ? 1 : 0);
