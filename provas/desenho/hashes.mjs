import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

// Without an argument it reads game/, where git keeps every ?v= empty. For the published form: node provas/desenho/hashes.mjs "$(node pipeline/blood/game_at.mjs HEAD)"
const GAME = process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(RAIZ, 'game');
const M = muta({
  S1: ['somas.js', "export const WASM = '", "export const WASM = '0"],
  S2: ['somas.js', 'export const SOMAS = {"":"', 'export const SOMAS = {"":"nao_ha.bin 00000000|'],
  S3: ['index.html', 'ponte.js?v=', 'ponte.js?v=0'],
  S4: ['index.html', '"../js/audio.js":"../js/audio.js?v=', '"../js/audio.js":"../js/audio_.js?v='],
  S5: ['somas.js', 'export const CEDO = [', 'export const CEDO = ["bici.bin","bici.bin","bici.bin",'],
  S6: ['somas.js', 'portas/fusca.bin|', 'portas/fusca.bin|nao_ha.bin|'],
});
const EXPECTED = M.espera({ S1: 'PROVED', S2: 'PROVED', S3: 'PROVED', S4: 'PROVED', S5: 'PROVED', S6: 'PROVED' });
const B = path.join(GAME, 'blood');
const hashOf = (f, n) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, n);
const results = [];
const report = (_, id, found, claim, details = []) => { results.push({ expected: EXPECTED[id], id, found }); console.log(`${found} ${id} ${claim}`); for (const d of details.slice(0, 12)) console.log('   ', d); };

const S = await import('data:text/javascript,' + encodeURIComponent(M.texto('somas.js', readFileSync(path.join(B, 'somas.js'), 'utf8'))));
const readB = f => M.texto(f, readFileSync(path.join(B, f), 'utf8'));

{ const s = hashOf(path.join(B, 'jogo.wasm'), 12);
  report('PROVED', 'S1', s === S.WASM ? 'PROVED' : 'REFUTED', `somas.js WASM (${S.WASM}) is the hash of jogo.wasm`, s === S.WASM ? [] : [`jogo.wasm hashes to ${s}`]); }

{ const l = []; let n = 0;
  for (const [folder, list] of Object.entries(S.SOMAS)) for (const x of list.split('|').filter(Boolean)) {
    const [name, s] = x.split(' '); const f = path.join(B, folder, name); n++;
    if (!existsSync(f)) l.push(`${folder}${name}: does not exist`); else if (hashOf(f, 8) !== s) l.push(`${folder}${name}: somas.js ${s}, file ${hashOf(f, 8)}`);
  }
  report('PROVED', 'S2', l.length ? 'REFUTED' : 'PROVED', `the ${n} SOMAS hashes match the files`, l); }

{ const l = []; let n = 0;
  const sources = [...readdirSync(B).filter(f => /\.(js|css)$/.test(f)), 'index.html'];
  for (const f of sources) for (const m of readB(f).matchAll(/([\w./]+\.(?:js|css|bin))\?v=(\w*)/g)) {
    const g = path.resolve(B, m[1]); if (!existsSync(g)) continue; n++;
    const s = hashOf(g, 12); if (s !== m[2]) l.push(`${f}: ${m[1]}?v=${m[2]}, file ${s}`);
  }
  report('PROVED', 'S3', l.length ? 'REFUTED' : 'PROVED', `the ${n} ?v= references in blood/*.js, *.css and index.html match the files`, l); }

{ const h = readB('index.html'), m = /<script type="importmap">(.*?)<\/script>/s.exec(h), l = []; let n = 0;
  for (const [from, to] of Object.entries(JSON.parse(m[1]).imports)) { const [u, v] = to.split('?v='); const f = path.resolve(B, u); n++; if (!existsSync(f)) l.push(`${from}: ${u} does not exist`); else if (hashOf(f, 12) !== v) l.push(`${from}: ${v}, file ${hashOf(f, 12)}`); }
  report('PROVED', 'S4', l.length ? 'REFUTED' : 'PROVED', `the ${n} importmap entries match the modules`, l); }

{ const l = [['CEDO', S.CEDO], ['CEDO_CELULAR', S.CEDO_CELULAR], ['CEDO_COMPUTADOR', S.CEDO_COMPUTADOR]].filter(([, x]) => x.length > 3).map(([n, x]) => `${n}: ${x.length} shifts`);
  const net = readFileSync(path.join(B, 'rede.js'), 'utf8'), three = /faltam = \[0, 0, 0\]/.test(net);
  report('PROVED', 'S5', l.length || !three ? 'REFUTED' : 'PROVED', 'the CEDO lists have at most three shifts, which is what rede.js counts', l); }

{ const l = [];
  for (const x of [S.CEDO, S.CEDO_CELULAR, S.CEDO_COMPUTADOR].flat()) for (const u of x.split(/[|;]/).filter(Boolean)) {
    const folder = u.includes('/') ? u.slice(0, u.lastIndexOf('/') + 1) : '', name = u.slice(folder.length);
    if (!(S.SOMAS[folder] || '').split('|').some(y => y.split(' ')[0] === name)) l.push(u);
  }
  report('PROVED', 'S6', l.length ? 'REFUTED' : 'PROVED', 'each file in CEDO has a hash in SOMAS', l); }

process.exit(results.every(r => r.expected === r.found) && M.aplicada() ? 0 : 1);
