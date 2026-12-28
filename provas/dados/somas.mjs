// Prova sobre os arquivos que o jogo publica: a soma de cada um em somas.js, os gêmeos .b.bin e os pacotes pac/.
// Uso: node provas/dados/somas.mjs [--muta caminho/relativo/a/game/blood] [--some caminho]  (o --muta troca o último byte desse arquivo na leitura, para ver as provas falharem)
import fs from 'fs'; import { createHash } from 'crypto'; import { brotliDecompressSync } from 'zlib'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), JOGO = RAIZ + 'game/', B = JOGO + 'blood/';
const i = process.argv.indexOf('--muta'), MUTA = i > 0 ? B + process.argv[i + 1] : null;
const le = f => { const d = fs.readFileSync(f); if (f === MUTA) { const c = Buffer.from(d); c[c.length - 1] ^= 1; return c; } return d; };
const { SOMAS, CEDO, CEDO_CELULAR, CEDO_COMPUTADOR } = await import(B + 'somas.js');
// as constantes e o miolo vêm do texto do gravador, não copiados à mão
const versao = fs.readFileSync(RAIZ + 'pipeline/blood/versao.mjs', 'utf8'), pac = fs.readFileSync(RAIZ + 'pipeline/blood/pacotes.mjs', 'utf8');
const DADOS = eval(versao.match(/const DADOS = (\[[^\]]*\])/)[1]);
const miolo = new Function('gunzipSync', 'return ' + pac.match(/function miolo[^\n]*/)[0])((await import('zlib')).gunzipSync);
const junta = l => { const h = Buffer.alloc(4 + 4 * l.length); h.writeUInt32LE(l.length, 0); l.forEach((d, i) => h.writeUInt32LE(d.length, 4 + 4 * i)); return Buffer.concat([h, ...l]); };
const soma = (d, n) => createHash('sha256').update(d).digest('hex').slice(0, n);

const somas = new Map(); for (const [p, l] of Object.entries(SOMAS)) for (const x of l.split('|')) { const [n, s] = x.split(' '); somas.set(p + n, s); }
const j = process.argv.indexOf('--some'); if (j > 0) somas.delete(process.argv[j + 1]); // tira uma soma, para ver S2 e S3 falharem
const res = [];
const diz = (esperado, id, ok, frase, ruins) => res.push({ esperado, id, v: ok ? 'PROVED' : 'REFUTED', frase: frase + (ruins.length ? ` (${ruins.length}: ${ruins.slice(0, 4).join(', ')})` : '') });

// S1 cada soma de somas.js é a do arquivo que está no disco
{ const r = []; for (const [u, s] of somas) { if (!fs.existsSync(B + u)) { r.push(u + ' falta'); continue; } if (soma(le(B + u), s.length) !== s) r.push(u); } diz('PROVED', 'S1', !r.length, `as ${somas.size} somas de somas.js batem com os arquivos`, r); }
// S2 todo arquivo de dados das pastas publicadas tem soma (sem soma ele é pedido sem ?v= e o aparelho guarda um velho por um ano)
{ const r = []; let n = 0; for (const d of DADOS) { const p = d === 'blood' ? '' : d.startsWith('blood/') ? d.slice(6) + '/' : `../${d}/`; if (!fs.existsSync(JOGO + d)) continue; for (const f of fs.readdirSync(JOGO + d, { withFileTypes: true })) if (f.isFile() && /\.(bin|json|webp|jpg)$/.test(f.name)) { n++; if (!somas.has(p + f.name)) r.push(p + f.name); } } diz('PROVED', 'S2', !r.length, `os ${n} arquivos de dados das pastas de DADOS estão em somas.js`, r); }
// S3 todo arquivo que a abertura pede existe e tem soma
const listas = [['D', CEDO], ['L', CEDO_CELULAR], ['P', CEDO_COMPUTADOR]];
{ const r = []; for (const [, t] of listas) for (const x of t) if (x) for (const u of x.split(/[;|]/)) if (!somas.has(u)) r.push(u); diz('PROVED', 'S3', !r.length, 'todo arquivo das listas CEDO tem soma e existe', r); }

// os pacotes, do jeito que rede.js os nomeia
const pacotes = []; for (const [letra, t] of listas) t.forEach((x, g) => { if (x) x.split(';').forEach((c, k) => { const l = c.split('|'); if (l.length > 1) pacotes.push({ nome: `pac/${letra}${g}.${k}`, l }); }); });
// T1 pac/X.bin é a junção dos arquivos de hoje, na ordem da lista
{ const r = []; for (const p of pacotes) { const a = B + p.nome + '.bin'; if (!fs.existsSync(a) || !le(a).equals(junta(p.l.map(u => le(B + u))))) r.push(p.nome); } diz('PROVED', 'T1', !r.length, `os ${pacotes.length} pacotes pac/*.bin são a junção exata dos arquivos das listas`, r); }
// T2 todo gêmeo .b.bin abre no mesmo conteúdo do original sem o gzip de fora (é o que pacotes.mjs promete)
const gemeos = [...somas.keys()].filter(u => u.endsWith('.b.bin'));
const abre = u => brotliDecompressSync(le(B + u));
{ const r = []; for (const g of gemeos) { const base = g.slice(0, -6), p = pacotes.find(p => p.nome === base); let quer;
  if (p) quer = junta(p.l.map(u => miolo(u, le(B + u))));
  else { const o = ['.bin', '.json'].map(e => base + e).find(u => fs.existsSync(B + u)); if (!o) { r.push(g + ' sem original'); continue; } quer = miolo(o, le(B + o)); }
  if (!abre(g).equals(quer)) r.push(g); }
  diz('PROVED', 'T2', !r.length, `os ${gemeos.length} gêmeos .b.bin abrem no original sem o gzip de fora`, r); }
// T3 piso/ e detalhe/ vão fechados ao jogo (ponte.js pagina_pede), que os abre pelo lugar de cada gzip. No gêmeo de um pacote o miolo tira o gzip de quem tem um só
{ const r = [], latentes = []; for (const p of pacotes) { if (!somas.has(p.nome + '.b.bin')) continue; for (const u of p.l) if (/^(piso|detalhe)\//.test(u)) { const d = le(B + u); if (!miolo(u, d).equals(d)) r.push(`${p.nome}:${u}`); } }
  // fora dos pacotes: os que seriam abertos se cedo.json os pusesse num pacote com gêmeo
  for (const d of ['piso', 'detalhe']) for (const f of fs.readdirSync(B + d)) { const u = `${d}/${f}`, b = le(B + u); if (!miolo(u, b).equals(b)) latentes.push(u); }
  const x = { esperado: 'LATENT', id: 'T3', v: r.length ? 'REFUTED' : latentes.length ? 'LATENT' : 'PROVED', frase: r.length ? `piso/ ou detalhe/ chega aberto ao jogo pelo gêmeo de um pacote (${r.slice(0, 4).join(', ')})` : `nenhum piso/ ou detalhe/ de pacote com gêmeo é gzip único hoje, mas ${latentes.length} de piso/ e detalhe/ são (${latentes.slice(0, 3).join(', ')}) e chegariam abertos se cedo.json os pusesse num pacote` };
  res.push(x); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
