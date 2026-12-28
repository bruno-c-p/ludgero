// Amarra a página aos arquivos que saíram junto com ela: node pipeline/blood/versao.mjs, depois de cada compilação e de cada arquivo trocado em game/.
// Todo arquivo é pedido com a soma dele no endereço. Por isso o aparelho guarda cada um por um ano e nem pergunta de novo (game/_headers), e logo após uma troca de versão,
// quando a rede ainda pode entregar um arquivo antigo, rede.js percebe pela soma e pede outra vez.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url'; import { pacotes } from './pacotes.mjs'; import { contrato } from './contrato.mjs';
const JOGO = fileURLToPath(new URL('../../game/', import.meta.url)), B = JOGO + 'blood/', le = f => fs.readFileSync(f, 'utf8');
const soma = (f, n = 12) => createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, n), lista = d => fs.readdirSync(JOGO + d, { withFileTypes: true }).filter(x => x.isFile()).map(x => x.name).sort();
const grava = (f, t) => { if (!fs.existsSync(f) || le(f) !== t) fs.writeFileSync(f, t); };
grava(JOGO + 'js/proto.js', `// Gravado por pipeline/blood/versao.mjs, a partir de pipeline/blood/contrato.mjs.\nexport const PROTO = ${contrato(path.join(JOGO, '..'))};\n`);
// uma junção já devolveu o número escrito à mão à página, e a sala recusaria todo mundo
for (const f of ['blood/sala.js', '../servidor/src/sala.js']) if (!/^import .*\{ PROTO \} from '[./]*(game\/)?js\/proto\.js'/m.test(le(JOGO + f)) || /\bPROTO = /.test(le(JOGO + f))) throw Error(`game/${f}: a versão da sala vem de import { PROTO } from game/js/proto.js, e não escrita à mão`);
// ---- somas.js: os dados ----
const DADOS = ['blood', 'blood/pac', 'blood/piso', 'blood/chao', 'blood/detalhe', 'blood/portas', 'blood/relogios', 'arv', 'arv/c', 'arv/m', 'arv/q', 'arv/q/longe', 'data', 'data/frota', 'gente', 'gente/m', 'gente/musculo', 'mat', 'mat/m', 'mat/c', 'ceu'], SOMAS = {};
const LISTAS = pacotes().map(l => JSON.stringify(l));
for (const d of DADOS) SOMAS[d === 'blood' ? '' : d.startsWith('blood/') ? d.slice(6) + '/' : `../${d}/`] = lista(d).filter(f => /\.(bin|json|webp|jpg)$/.test(f)).map(f => `${f} ${soma(`${JOGO}${d}/${f}`, 8)}`).join('|');
grava(B + 'somas.js', `// Gravado por pipeline/blood/versao.mjs: a soma de cada arquivo de dados e, em CEDO, os que a abertura pede (pipeline/blood/cedo.mjs), por turno e por pacote (pipeline/blood/pacotes.mjs).
export const WASM = '${soma(B + 'jogo.wasm')}';
export const CEDO = ${LISTAS[0]}, CEDO_CELULAR = ${LISTAS[1]}, CEDO_COMPUTADOR = ${LISTAS[2]};
export const SOMAS = ${JSON.stringify(SOMAS, null, 0).replaceAll('","', '",\n"')};
`);
// ---- quem chama quem: os arquivos de blood/ levam a soma escrita no próprio texto ----
const QUEM = [...lista('blood').filter(f => /\.(js|css)$/.test(f)), 'index.html'], REF = /([\w./]+\.(?:js|css|bin))\?v=\w*/g;
// módulos de game/js não têm soma no texto, porque o servidor e o gerador também os leem: a página traduz o endereço deles num mapa
const js = d => lista(d).filter(f => f.endsWith('.js')).map(f => `../${d}/${f}`), MODULOS = ['js', 'js/frota', 'js/som'].flatMap(js), mapa = Object.fromEntries(MODULOS.map(u => [u, `${u}?v=${soma(path.join(B, u))}`]));
mapa['../js/pedalada.js'] = `./pedalada.js?v=${soma(B + 'pedalada.js')}`;
const PRE = /<!--pre-->.*?<!--\/pre-->/s, MAPA = /<script type="importmap">.*?<\/script>/s;
// tudo o que é importado na abertura, de uma vez: sem isto o navegador só descobre cada módulo depois de ler o que o chama
function carregados() {
  const vistos = new Set(), anda = f => { if (vistos.has(f)) return; vistos.add(f); for (const m of le(f).matchAll(/(?:^|[;\s])(?:import|export)\s[^;'"()]*?from\s*'([^'?]+)[^']*'/g)) { const u = path.resolve(path.dirname(f), m[1]), rel = path.relative(B, u); anda(mapa[rel] ? path.resolve(B, mapa[rel].split('?')[0]) : u); } };
  anda(B + 'ponte.js'); for (const f of ['mudanca.js', 'menu.js']) anda(JOGO + 'js/' + f);
  return [...vistos].map(f => { const rel = path.relative(B, f); return Object.values(mapa).find(x => x.replace(/^\.\//, '').split('?')[0] === rel)?.replace(/^\.\//, '') || `${rel}?v=${soma(f)}`; });
}
for (let volta = 0, mudou = true; mudou; volta++) {
  if (volta > 20) throw Error('os arquivos se chamam em círculo'); mudou = false;
  for (const f of QUEM) {
    const a = le(B + f); let n = a.replace(REF, (t, u) => { const g = path.resolve(B, u); return fs.existsSync(g) ? `${u}?v=${soma(g)}` : t; });
    if (f === 'index.html') { if (!PRE.test(n) || !MAPA.test(n)) throw Error('index.html mudou: não achei onde pôr os módulos'); n = n.replace(MAPA, () => `<script type="importmap">${JSON.stringify({ imports: mapa })}</script>`).replace(PRE, () => `<!--pre-->${carregados().map(u => `<link rel="modulepreload" href="${u}">`).join('')}<!--/pre-->`); }
    if (n !== a) { fs.writeFileSync(B + f, n); mudou = true; }
  }
}
console.log('versão', soma(B + 'jogo.wasm'));
