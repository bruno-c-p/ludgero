import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const GAME = process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(RAIZ, 'game');
const M = muta({
  S1: ['somas.js', "export const WASM = '", "export const WASM = '0"],
  S2: ['somas.js', 'export const SOMAS = {"":"', 'export const SOMAS = {"":"nao_ha.bin 00000000|'],
  S3: ['index.html', 'ponte.js?v=', 'ponte.js?v=0'],
  S4: ['index.html', '"../js/audio.js":"../js/audio.js?v=', '"../js/audio.js":"../js/audio_.js?v='],
  S5: ['somas.js', 'export const CEDO = [', 'export const CEDO = ["bici.bin","bici.bin","bici.bin",'],
  S6: ['somas.js', 'portas/fusca.bin|', 'portas/fusca.bin|nao_ha.bin|'],
});
const ESPERADO = M.espera({ S1: 'PROVED', S2: 'PROVED', S3: 'PROVED', S4: 'PROVED', S5: 'PROVED', S6: 'PROVED' });
const B = path.join(GAME, 'blood');
const soma = (f, n) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, n);
const resultados = [];
const diz = (_, id, achado, frase, detalhe = []) => { resultados.push({ esperado: ESPERADO[id], id, achado }); console.log(`${achado} ${id} ${frase}`); for (const d of detalhe.slice(0, 12)) console.log('   ', d); };

const S = await import('data:text/javascript,' + encodeURIComponent(M.texto('somas.js', readFileSync(path.join(B, 'somas.js'), 'utf8'))));
const leB = f => M.texto(f, readFileSync(path.join(B, f), 'utf8'));

{ const s = soma(path.join(B, 'jogo.wasm'), 12);
  diz('PROVED', 'S1', s === S.WASM ? 'PROVED' : 'REFUTED', `somas.js WASM (${S.WASM}) é a soma do jogo.wasm`, s === S.WASM ? [] : [`jogo.wasm soma ${s}`]); }

{ const l = []; let n = 0;
  for (const [pasta, lista] of Object.entries(S.SOMAS)) for (const x of lista.split('|').filter(Boolean)) {
    const [nome, s] = x.split(' '); const f = path.join(B, pasta, nome); n++;
    if (!existsSync(f)) l.push(`${pasta}${nome}: não existe`); else if (soma(f, 8) !== s) l.push(`${pasta}${nome}: somas.js ${s}, arquivo ${soma(f, 8)}`);
  }
  diz('PROVED', 'S2', l.length ? 'REFUTED' : 'PROVED', `as ${n} somas de SOMAS batem com os arquivos`, l); }

{ const l = []; let n = 0;
  const quem = [...readdirSync(B).filter(f => /\.(js|css)$/.test(f)), 'index.html'];
  for (const f of quem) for (const m of leB(f).matchAll(/([\w./]+\.(?:js|css|bin))\?v=(\w*)/g)) {
    const g = path.resolve(B, m[1]); if (!existsSync(g)) continue; n++;
    const s = soma(g, 12); if (s !== m[2]) l.push(`${f}: ${m[1]}?v=${m[2]}, arquivo ${s}`);
  }
  diz('PROVED', 'S3', l.length ? 'REFUTED' : 'PROVED', `as ${n} referências ?v= de blood/*.js, *.css e index.html batem com os arquivos`, l); }

{ const h = leB('index.html'), m = /<script type="importmap">(.*?)<\/script>/s.exec(h), l = []; let n = 0;
  for (const [de, para] of Object.entries(JSON.parse(m[1]).imports)) { const [u, v] = para.split('?v='); const f = path.resolve(B, u); n++; if (!existsSync(f)) l.push(`${de}: ${u} não existe`); else if (soma(f, 12) !== v) l.push(`${de}: ${v}, arquivo ${soma(f, 12)}`); }
  diz('PROVED', 'S4', l.length ? 'REFUTED' : 'PROVED', `as ${n} entradas do importmap batem com os módulos`, l); }

{ const l = [['CEDO', S.CEDO], ['CEDO_CELULAR', S.CEDO_CELULAR], ['CEDO_COMPUTADOR', S.CEDO_COMPUTADOR]].filter(([, x]) => x.length > 3).map(([n, x]) => `${n}: ${x.length} turnos`);
  const rede = readFileSync(path.join(B, 'rede.js'), 'utf8'), tres = /faltam = \[0, 0, 0\]/.test(rede);
  diz('PROVED', 'S5', l.length || !tres ? 'REFUTED' : 'PROVED', 'as listas de CEDO têm até três turnos, o que rede.js conta', l); }

{ const l = [];
  for (const x of [S.CEDO, S.CEDO_CELULAR, S.CEDO_COMPUTADOR].flat()) for (const u of x.split(/[|;]/).filter(Boolean)) {
    const pasta = u.includes('/') ? u.slice(0, u.lastIndexOf('/') + 1) : '', nome = u.slice(pasta.length);
    if (!(S.SOMAS[pasta] || '').split('|').some(y => y.split(' ')[0] === nome)) l.push(u);
  }
  diz('PROVED', 'S6', l.length ? 'REFUTED' : 'PROVED', 'cada arquivo de CEDO tem soma em SOMAS', l); }

process.exit(resultados.every(r => r.esperado === r.achado) && M.aplicada() ? 0 : 1);
