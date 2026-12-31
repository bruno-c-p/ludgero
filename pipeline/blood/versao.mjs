import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url'; import { packs } from './packs.mjs'; import { protoModule } from './contract.mjs'; import { readoutsModule } from './readouts.mjs'; import { GENERATED, blank, isStamped } from './adopt.mjs'; import { staleWasm } from './built.mjs';
// Writes proto.js, readouts.js, the packs and somas.js, and keeps hashes out of the files git keeps.
//   --confere   writes nothing and fails when something is out of date. Checks jogo.wasm too
//   --publish   also fills in the hash of every ?v=, the import map and the preload list. Only for a folder that will be published and never committed
//   --no-wasm   for checks that never open the game: somas.js gets no hash for jogo.wasm. With --confere, checks only what git keeps
const has = o => process.argv.includes(o), CHECK = has('--confere'), PUBLISH = has('--publish'), NO_WASM = has('--no-wasm'), stale = [];
const fail = l => { console.error(l.join('\n')); process.exit(1); };
if (!NO_WASM) { const why = staleWasm(); if (why) fail([why]); }
const GAME = fileURLToPath(new URL('../../game/', import.meta.url)), B = GAME + 'blood/', read = f => fs.readFileSync(f, 'utf8');
const hash = (f, n = 12) => createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, n), listFiles = d => fs.readdirSync(GAME + d, { withFileTypes: true }).filter(x => x.isFile()).map(x => x.name).sort();
const write = (f, t) => { if (fs.existsSync(f) && read(f) === t) return; const name = path.relative(path.join(GAME, '..'), f); if (!CHECK) fs.writeFileSync(f, t); else if (!NO_WASM || !GENERATED.includes(name)) stale.push(name); };
write(GAME + 'js/proto.js', protoModule(path.join(GAME, '..')));
write(GAME + 'js/readouts.js', readoutsModule(path.join(GAME, '..')));
for (const f of ['blood/sala.js', '../servidor/src/sala.js']) if (!/^import .*\{ [^}]*\bPROTO\b[^}]*\} from '[./]*(game\/)?js\/proto\.js'/m.test(read(GAME + f)) || /\bPROTO = /.test(read(GAME + f))) throw Error(`game/${f}: the room version comes from import { PROTO } from game/js/proto.js, not written by hand`);
const DATA_DIRS = ['blood', 'blood/pac', 'blood/light', 'blood/piso', 'blood/chao', 'blood/detalhe', 'blood/north', 'blood/north/pavement', 'blood/portas', 'blood/relogios', 'arv', 'arv/c', 'arv/m', 'arv/photos/c', 'arv/photos/m', 'arv/q', 'arv/q/longe', 'data', 'data/frota', 'gente', 'gente/body', 'gente/m', 'gente/musculo', 'mat', 'mat/m', 'mat/c', 'ceu'], SUMS = {};
const LISTS = packs().map(l => JSON.stringify(l));
for (const d of DATA_DIRS) SUMS[d === 'blood' ? '' : d.startsWith('blood/') ? d.slice(6) + '/' : `../${d}/`] = listFiles(d).filter(f => /\.(bin|json|webp|jpg)$/.test(f)).map(f => `${f} ${hash(`${GAME}${d}/${f}`, 8)}`).join('|');
write(B + 'somas.js', `export const WASM = '${NO_WASM ? '' : hash(B + 'jogo.wasm')}';
export const CEDO = ${LISTS[0]}, CEDO_CELULAR = ${LISTS[1]}, CEDO_COMPUTADOR = ${LISTS[2]};
export const SOMAS = ${JSON.stringify(SUMS, null, 0).replaceAll('","', '",\n"')};
`);
const STAMPED = [...listFiles('blood').filter(f => /\.(js|css)$/.test(f)), 'index.html'], REF = /([\w./]+\.(?:js|css|bin))\?v=\w*/g;
const js = d => listFiles(d).filter(f => f.endsWith('.js')).map(f => `../${d}/${f}`), MODULES = ['js', 'js/frota', 'js/som'].flatMap(js), importMap = Object.fromEntries(MODULES.map(u => [u, `${u}?v=${hash(path.join(B, u))}`]));
importMap['../js/pedalada.js'] = `./pedalada.js?v=${hash(B + 'pedalada.js')}`;
const PRE = /<!--pre-->.*?<!--\/pre-->/s, IMPORT_MAP = /<script type="importmap">.*?<\/script>/s;
// everything imported at startup, all at once: without this the browser finds each module only after reading the one that imports it
function preloaded() {
  const seen = new Set(), visit = f => { if (seen.has(f)) return; seen.add(f); for (const m of read(f).matchAll(/(?:^|[;\s])(?:import|export)\s[^;'"()]*?from\s*'([^'?]+)[^']*'/g)) { const u = path.resolve(path.dirname(f), m[1]), rel = path.relative(B, u); visit(importMap[rel] ? path.resolve(B, importMap[rel].split('?')[0]) : u); } };
  visit(B + 'ponte.js'); for (const f of ['mudanca.js', 'menu.js']) visit(GAME + 'js/' + f);
  return [...seen].map(f => { const rel = path.relative(B, f); return Object.values(importMap).find(x => x.replace(/^\.\//, '').split('?')[0] === rel)?.replace(/^\.\//, '') || `${rel}?v=${hash(f)}`; });
}
if (!PUBLISH) for (const f of STAMPED) if (isStamped('game/blood/' + f)) write(B + f, blank(read(B + f)));
if (stale.length) fail(['Out of date: ' + stale.join(', ') + '. Run pipeline/blood/compila.sh']);
for (let round = 0, changed = PUBLISH; changed; round++) {
  if (round > 20) throw Error('the files reference each other in a circle'); changed = false;
  for (const f of STAMPED) {
    const a = read(B + f); let n = a.replace(REF, (t, u) => { const g = path.resolve(B, u); return fs.existsSync(g) ? `${u}?v=${hash(g)}` : t; });
    if (f === 'index.html') { if (!PRE.test(n) || !IMPORT_MAP.test(n)) throw Error('index.html changed: could not find where to put the modules'); n = n.replace(IMPORT_MAP, () => `<script type="importmap">${JSON.stringify({ imports: importMap })}</script>`).replace(PRE, () => `<!--pre-->${preloaded().map(u => `<link rel="modulepreload" href="${u}">`).join('')}<!--/pre-->`); }
    if (n !== a) { fs.writeFileSync(B + f, n); changed = true; }
  }
}
if (!NO_WASM) console.log('version', hash(B + 'jogo.wasm'));
