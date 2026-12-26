// Junta em pacotes os arquivos pequenos que a abertura pede (cedo.json) e faz o gêmeo em Brotli do que fica menor assim. O versao.mjs chama sempre, e só refaz o que mudou.
// - Eram mais de 400 pedidos pequenos: no Safari, a 100 Mbps, a rede levava quase o dobro do que os bytes pediam. Cada arquivo continua no lugar dele, para quando o pacote falhar.
// - Pacote: quantos são, o tamanho de cada um (números de 4 bytes) e os arquivos em seguida. O nome é o aparelho (D os dois, L celular, P computador), o turno e a posição na lista.
// - x.b.bin é o mesmo conteúdo em Brotli, sem o gzip de dentro. O Safari abre sozinho desde o 18.4; os outros navegadores ficam com o x.bin.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { brotliCompressSync, gunzipSync, gzipSync, constants as Z } from 'zlib'; import { fileURLToPath } from 'url';
const B = fileURLToPath(new URL('../../game/blood/', import.meta.url)), PASTA = B + 'pac/', FEITOS = new URL('pacotes.json', import.meta.url);
const PEQUENO = 300e3, CHEIO = 1.2e6, VALE = 4096, FOTO = /\.(webp|jpg)$/;
/** O conteúdo sem o gzip. Fica como está o surf.bin, que o jogo abre aos pedaços para não ter o mapa inteiro na memória, e o que não é um gzip só. */
function miolo(u, d) { if (u.endsWith('/surf.bin') || d[0] !== 31 || d[1] !== 139) return d; try { const c = gunzipSync(d), n = d.length; return c.length === d.readUInt32LE(n - 4) ? c : d; } catch { return d; } }
const junta = l => { const h = Buffer.alloc(4 + 4 * l.length); h.writeUInt32LE(l.length, 0); l.forEach((d, i) => h.writeUInt32LE(d.length, 4 + 4 * i)); return Buffer.concat([h, ...l]); };
const brotli = d => brotliCompressSync(d, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_LGWIN]: 22, [Z.BROTLI_PARAM_SIZE_HINT]: d.length } });
/** Os grupos de um turno: arquivo grande vai sozinho; os pequenos enchem pacotes, dados com dados e fotos com fotos. */
function grupos(l) {
  const r = [], aberto = {}; for (const u of l) {
    const n = fs.statSync(B + u).size; if (n >= PEQUENO) { r.push([u]); continue; }
    const k = FOTO.test(u); let g = aberto[k]; if (!g || g.n + n > CHEIO) { g = aberto[k] = { n: 0, l: [] }; r.push(g.l); } g.l.push(u); g.n += n;
  } return r;
}
/** Devolve as três listas que o rede.js lê: por turno, os grupos separados por ; e os arquivos de cada um por |. */
export function pacotes() {
  const cedo = JSON.parse(fs.readFileSync(new URL('cedo.json', import.meta.url))), antes = fs.existsSync(FEITOS) ? JSON.parse(fs.readFileSync(FEITOS)) : {}, agora = {}; fs.mkdirSync(PASTA, { recursive: true }); let refeitos = 0;
  const listas = [['D', cedo.dos], ['L', cedo.celular], ['P', cedo.computador]].map(([letra, turnos]) => turnos.map((l, t) => grupos(l.filter(u => fs.existsSync(B + u))).map((g, i) => {
    const so = g.length === 1, nome = so ? g[0].replace(/\.(bin|json)$/, '') : `pac/${letra}${t}.${i}`; if (so && FOTO.test(nome)) return g[0];
    const dados = g.map(u => fs.readFileSync(B + u)), h = createHash('sha256'); g.forEach((u, k) => h.update(u + ' ' + dados[k].length + '\n').update(dados[k])); const s = h.digest('hex').slice(0, 16), b = `${B}${nome}.b.bin`, a = `${B}${nome}.bin`;
    if (antes[nome]?.s === s && fs.existsSync(b) === antes[nome].b && (so || fs.existsSync(a))) agora[nome] = antes[nome];
    else {
      const inteiro = so ? dados[0] : junta(dados), cru = g.map((u, k) => miolo(u, dados[k])), foto = FOTO.test(g[0]);
      if (!so) fs.writeFileSync(a, inteiro); const z = foto || so && g[0].endsWith('/surf.bin') ? null : brotli(so ? cru[0] : junta(cru)); // .json a Cloudflare já manda apertado
      const vale = !!z && (g[0].endsWith('.json') && so ? gzipSync(inteiro).length : inteiro.length) - z.length >= VALE; if (vale) fs.writeFileSync(b, z); else fs.rmSync(b, { force: true });
      agora[nome] = { s, b: vale }; refeitos++;
    }
    return g.join('|');
  }).join(';')));
  for (const n in antes) if (!agora[n]) { fs.rmSync(`${B}${n}.b.bin`, { force: true }); if (n.startsWith('pac/')) fs.rmSync(`${B}${n}.bin`, { force: true }); }
  const t = JSON.stringify(agora).replaceAll('},', '},\n') + '\n'; if (!fs.existsSync(FEITOS) || fs.readFileSync(FEITOS, 'utf8') !== t) fs.writeFileSync(FEITOS, t);
  if (refeitos) console.log(refeitos, 'pacotes refeitos'); return listas;
}
