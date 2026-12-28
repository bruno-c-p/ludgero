// Roda as provas dos invariantes e dá um resultado só. Uso: node provas/roda.mjs [parte do caminho] [--defeitos]
//   --defeitos  em vez das provas, estraga cópias do código e confere que cada prova percebe. Leva bem mais.
// Cada linha é VEREDITO, código e frase. Falha quando um veredito muda, não quando um defeito já conhecido continua lá.
// Vão poucas de cada vez, para caber numa máquina ocupada. O que falta instalar aparece como PULEI, e aí a saída é 2.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.dirname(AQUI), VAGAS = 3, filtro = process.argv.slice(2).find(a => !a.startsWith('--')) || '', DEFEITOS = process.argv.includes('--defeitos');
// apoio não é prova; os casos de rua.mjs vão separados
const APOIO = new Set(['sala/mundo.mjs', 'dados/pln.mjs', ...['banca', 'glsl', 'raiz', 'wasm', 'muta'].map(f => `desenho/${f}.mjs`)]), CASOS = { 'sala/rua.mjs': ['gente', 'policia', 'pega', 'trio'], 'desenho/programas.mjs': ['computador', 'celular'], 'desenho/estado.mjs': ['computador', 'celular'] };
const estraga = f => /\/(muta|defeitos)/.test(f);
const fila = fs.readdirSync(AQUI, { withFileTypes: true }).filter(d => d.isDirectory()).flatMap(d => fs.readdirSync(path.join(AQUI, d.name)).filter(f => /\.(mjs|py)$/.test(f)).map(f => `${d.name}/${f}`)).filter(f => !APOIO.has(f) && !f.includes('/_') && estraga(f) === DEFEITOS && f.includes(filtro)).flatMap(f => (CASOS[f] || [null]).map(c => [f, c]));
let falhou = 0, pulou = 0; const conta = {};
const uma = ([f, c]) => new Promise(ok => {
  if (f === 'sala/ao_vivo.mjs' && !fs.existsSync(path.join(RAIZ, 'servidor/node_modules'))) { pulou++; console.log(`PULEI ${f}: rode npm ci em servidor/`); return ok(); }
  const alvo = path.join(AQUI, f), p = f.endsWith('.py') ? spawn('uv', ['run', '-q', '--with', 'z3-solver==4.13.4.0', '--with', 'numpy', 'python', alvo], { cwd: RAIZ }) : spawn(process.execPath, [alvo, ...(c ? [c] : [])], { cwd: RAIZ });
  let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('error', e => { falhou++; console.log(`FALHOU ${f}: ${e.message}`); ok(); });
  p.on('close', q => { for (const l of s.split('\n')) { const v = l.match(/^(PROVED|REFUTED|LATENT|TESTED|OPEN)\s+\S/); if (v) { conta[v[1]] = (conta[v[1]] || 0) + 1; console.log(l); } } if (q) { falhou++; console.log(`FALHOU ${f}${c ? ' ' + c : ''} (saída ${q})\n${s.trim().split('\n').slice(-6).join('\n')}`); } ok(); });
});
await Promise.all(Array.from({ length: VAGAS }, async () => { while (fila.length) await uma(fila.shift()); }));
console.log(`\n${Object.entries(conta).map(([k, n]) => `${k} ${n}`).join(', ')}. ${falhou ? `${falhou} provas mudaram ou não rodaram.` : 'Nenhum veredito mudou.'}`); process.exitCode = falhou ? 1 : pulou ? 2 : 0;
