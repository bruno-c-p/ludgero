import { execFileSync } from 'child_process'; import { createHash, randomUUID } from 'crypto'; import fs from 'fs'; import http from 'http'; import { createRequire } from 'module'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { parseArgs } from 'util';
import { FORMAT, MEMORY, METRICS, compare, range, limitOf } from './contas.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), CACHE = path.join(os.tmpdir(), 'ludgero-quadros');
const SCENES = [
  { nome: 'praça de dia', x: 41, z: -28, yaw: 1.4, hora: 15 },
  { nome: 'praça à noite', x: 41, z: -28, yaw: 1.4, hora: 22 },
  { nome: 'avenida à noite', x: 60, z: -85, yaw: 2, hora: 22 },
  { nome: 'bairro à noite', x: -123.1, z: -429.7, yaw: .88, hora: 22 },
  { nome: 'correndo na praça', x: 41, z: 48, yaw: 2.3, hora: 15, jeito: 'corre' },
  { nome: 'dirigindo o Fusca', x: 60, z: -37, yaw: 1.4, hora: 15, jeito: 'dirige' },
  { nome: 'praça na chuva', x: 41, z: -28, yaw: 1.4, hora: 15, jeito: 'chuva' },
];
const DEFAULTS = { commits: 'HEAD', vezes: '5', aquece: '3', mede: '5', cenas: '', tela: '1280x720', escala: '1', qualidade: '1', ritmo: 'livre', espera: '0', saida: '' }, QUICK = { vezes: '1', aquece: '1', mede: '2' };
const CLOCK = 1767182400000, BUSY = { processador: .35, placa: .3 };
const USAGE = `Usage:
  node tests/quadros/quadros.mjs mede [--commits=main,HEAD] [options]
  node tests/quadros/quadros.mjs compara A.json B.json [--json=file]

  --commits=A,B     commits or branches, measured in alternation (HEAD)
  --vezes=5         runs of each commit, up to 10; fewer than 5 give no verdict
  --aquece=3        seconds painted and discarded before measuring each scene
  --mede=5          seconds measured in each scene
  --cenas=noite     only the scenes with this text in the name
  --tela=1280x720   window size, with 1 dot per pixel
  --escala=1        side of the scene over the side of the screen
  --qualidade=1     0 light, 1 medium, 2 pretty
  --ritmo=livre     livre: one frame at a time, until the GPU finishes; tela: the interval between frames at the display pace
  --espera=0        minutes it may wait, in total, for a free machine; also redoes a contended run
  --saida=folder    where to save the JSON files and the photos
  --rapida          checks the command: 1 run, 2 scenes, 1 s of warm-up and 2 s measured
  --simulada        GPU simulated on the CPU; never gives a verdict`;

class Refusal extends Error { constructor(codigo, message) { super(message); this.status = codigo; } }
const wait = ms => new Promise(r => setTimeout(r, ms)), hashOf = s => createHash('sha256').update(s).digest('hex').slice(0, 12), git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const v1 = x => x.toFixed(1).replace('.', ','), run = (c, ...a) => { try { return execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } }, MAC = process.platform === 'darwin';

function commit(pedido) {
  let sha, jogo; try { sha = git('rev-parse', '--verify', `${pedido}^{commit}`); jogo = git('rev-parse', `${sha}:game`); git('cat-file', '-e', `${sha}:game/blood/medir.js`); } catch { throw new Refusal(2, `${pedido}: is not a commit with game/blood/medir.js`); }
  return { pedido, sha, jogo };
}
function gameFolder({ jogo }) {
  const folder = path.join(CACHE, jogo); if (fs.existsSync(folder)) return folder;
  const partial = `${folder}.${process.pid}`, tar = `${partial}.tar`; fs.mkdirSync(partial, { recursive: true });
  git('archive', '-o', tar, jogo); execFileSync('tar', ['-xf', tar, '-C', partial]); fs.rmSync(tar); fs.renameSync(partial, folder); return folder;
}
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
async function serve(folder) {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    if (u === '/favicon.ico' || u.startsWith('/sala/')) { r.writeHead(204); return r.end(); }
    const f = u === '/blood/medir.js' ? path.join(HERE, 'pagina.js') : path.join(folder, u);
    if (!f.startsWith(folder + path.sep) && u !== '/blood/medir.js' || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r)); return srv;
}

const coreTimes = () => os.cpus().reduce(([idle, total], { times: t }) => [idle + t.idle, total + t.user + t.nice + t.sys + t.irq + t.idle], [0, 0]);
const gpuUse = () => { const m = /"Device Utilization %"=(\d+)/.exec(run('ioreg', '-r', '-d', '1', '-c', 'IOAccelerator')); return m ? m[1] / 100 : null; };
async function occupancy() {
  const [l0, t0] = coreTimes(), placa = []; for (let i = 0; i < 4; i++) { await wait(300); if (MAC) placa.push(gpuUse()); }
  const [l1, t1] = coreTimes(); return { processador: +(1 - (l1 - l0) / (t1 - t0)).toFixed(2), placa: range(placa)?.meio ?? null, carga: +os.loadavg()[0].toFixed(1) };
}
const isBusy = o => o.processador > BUSY.processador || o.placa > BUSY.placa;

function machine() {
  const id = MAC && /"IOPlatformUUID" = "([^"]+)"/.exec(run('ioreg', '-rd1', '-c', 'IOPlatformExpertDevice'))?.[1] || os.hostname(), pmset = MAC ? run('pmset', '-g') : '';
  return { maquina: hashOf(id), processador: os.cpus()[0].model, nucleos: os.cpus().length, memoria: Math.round(os.totalmem() / 2 ** 30), sistema: `${os.platform()} ${os.release()} ${os.arch()}`, energia: MAC ? /AC Power/.test(run('pmset', '-g', 'batt')) ? 'tomada' : 'bateria' : null, economia: /lowpowermode\s+1/.test(pmset) };
}

function navegador() {
  const folders = ['/usr/lib/node_modules/', run('npm', 'root', '-g').trim() + '/'];
  for (const p of folders) try { return createRequire(p)('playwright').chromium; } catch { }
  throw new Refusal(2, 'Playwright is missing: npm install -g playwright, or NODE_PATH with its folder.');
}
const SIMULATED_GPU = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const inPage = inicio => {
  let desde = null; window.RELOGIO = () => { desde = performance.now(); }; Date.now = () => inicio + (desde === null ? 0 : Math.round(performance.now() - desde));
  const daTela = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.RITMO ? window.RITMO(f) : daTela(f);
};
// `footprint` is the memory the system charges to the process; on a Mac, GPU memory counts towards the GPU process.
const footprint = pid => { const m = /Footprint: ([\d.]+) (KB|MB|GB)/.exec(MAC && pid ? run('footprint', '-p', String(pid)) : ''); return m ? Math.round(m[1] * { KB: 1 / 1024, MB: 1, GB: 1024 }[m[2]]) : null; };
async function memoryOf(p, browserSession, pageSession) {
  await pageSession.send('HeapProfiler.collectGarbage'); const { usedSize } = await pageSession.send('Runtime.getHeapUsage'), { processInfo } = await browserSession.send('SystemInfo.getProcessInfo'), largest = tipo => processInfo.filter(x => x.type === tipo).map(x => footprint(x.id)).reduce((a, b) => b === null ? a : Math.max(a ?? 0, b), null);
  return { js: Math.round(usedSize / 2 ** 20), wasm: Math.round(await p.evaluate(() => window.MEDIDA.wasm()) / 2 ** 20), pagina: largest('renderer'), placa: largest('GPU') };
}
const displayPace = () => new Promise(r => { const l = []; let before = 0; const f = t => { if (before) l.push(t - before); before = t; if (l.length < 60) requestAnimationFrame(f); else r(l.sort((a, b) => a - b)[30]); }; requestAnimationFrame(f); });

async function runOnce({ chromium, endereco: address, ajuste, cenas, simulada, fotos: photos }) {
  const falhas = [], r = { inicio: new Date().toISOString(), falhas, telaVazia: null, abertura: null, memoria: {}, cenas: {} };
  const b = await chromium.launch({ channel: 'chromium', args: simulada ? SIMULATED_GPU : [] });
  try {
    const p = await b.newPage({ viewport: { width: ajuste.largura, height: ajuste.altura }, deviceScaleFactor: 1 }); r.navegador = `Chromium ${b.version()}`; r.telaVazia = await p.evaluate(displayPace);
    await p.addInitScript(inPage, CLOCK); p.on('pageerror', x => falhas.push(String(x).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') falhas.push(`${m.text()} ${m.location().url}`.slice(0, 300)); }); p.on('crash', () => falhas.push('the page closed by itself'));
    const browserSession = await b.newBrowserCDPSession(), pageSession = await p.context().newCDPSession(p), marks = {}; await p.exposeFunction('MARCO', async k => { const { processInfo: l } = await browserSession.send('SystemInfo.getProcessInfo'); marks[k] = { placa: l.find(x => x.type === 'GPU')?.cpuTime ?? null, nossos: l.reduce((s, x) => s + x.cpuTime, 0) * 1000, nucleos: coreTimes() }; });
    await p.goto(`${address}/blood/?medir&tempos&mudo&dobra=0&q=${ajuste.qualidade}&escala=${ajuste.escala}`); await p.waitForFunction('window.MEDIDA', null, { timeout: 180000, polling: 250 });
    Object.assign(r, await p.evaluate(() => { const { passa, wasm, ...m } = window.MEDIDA; return m; }));
    if (!simulada && /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(r.placa)) throw new Refusal(4, `No real GPU: ${r.placa}. Use --simulada to check only the command.`);
    r.memoria.aberta = await memoryOf(p, browserSession, pageSession);
    for (const c of cenas) { try { const m = r.cenas[c.nome] = await p.evaluate(([c, a]) => window.MEDIDA.passa(c, a), [c, ajuste]); const { começa: a, termina: z } = marks, total = z.nucleos[1] - a.nucleos[1]; m.processoDaPlaca = z.placa === null ? null : +((z.placa - a.placa) * 1000 / m.intervalos.length).toFixed(2); m.alheio = +Math.max(0, (total - z.nucleos[0] + a.nucleos[0] - z.nossos + a.nossos) / total).toFixed(2); } catch (x) { if (p.isClosed()) throw x; falhas.push(String(x.message).split('\n')[0]); continue; } if (photos) await p.screenshot({ path: `${photos}-${c.nome.replaceAll(' ', '-')}.png` }); }
    r.memoria.fim = await memoryOf(p, browserSession, pageSession);
  } catch (x) { if (x instanceof Refusal) throw x; falhas.push(String(x).slice(0, 300)); } finally { await b.close(); }
  return r;
}

const F = f => f ? `${v1(f.meio)} (${v1(f.de)}–${v1(f.ate)})` : 'not measured', table = rows => { const L = rows[0].map((_, i) => Math.max(...rows.map(l => String(l[i]).length))); for (const l of rows) console.log(l.map((c, i) => i ? String(c).padStart(L[i]) : String(c).padEnd(L[i])).join('  ')); };
function show(m) {
  const good = m.repeticoes.filter(r => r.abertura), ab = f => F(range(good.map(f)));
  console.log(`\n${m.commit.pedido} ${m.commit.sha.slice(0, 8)} · ${m.repeticoes.length} runs${m.refeitas ? ` (plus ${m.refeitas} redone, machine busy)` : ''} · ${m.ambiente.simulada ? 'SIMULATED GPU, does not count as smoothness' : m.ambiente.placa} · ${m.ajuste.largura}×${m.ajuste.altura}, scale ${m.ajuste.escala}, quality ${m.ajuste.qualidade}, pace ${m.ajuste.ritmo}`);
  if (good.length) { const steps = Object.keys(good[0].abertura.quando); console.log('Startup in ms, counted from the start of the page, median (lowest–highest)'); table([['step', 'ms'], ...steps.map(k => [k, ab(r => r.abertura.quando[k] ?? null)])]); }
  if (good.length) { console.log('Memory in MB, median of the runs (lowest–highest)'); table([['', 'city open', 'after the scenes'], ...Object.entries(MEMORY).map(([k, nome]) => [nome, ...['aberta', 'fim'].map(q => F(range(good.map(r => r.memoria[q]?.[k] ?? null))))])]); }
  const names = [...new Set(m.repeticoes.flatMap(r => Object.keys(r.cenas)))]; if (!names.length) return;
  console.log('Execution in ms per frame, median of the runs (lowest–highest)');
  table([['scene', ...Object.keys(METRICS), 'frames', 'draws', 'M triangles', 'limit'], ...names.map(n => { const l = m.repeticoes.filter(r => r.cenas[n]); return [n, ...Object.values(METRICS).map(f => F(range(l.map(r => f(r.cenas[n]))))), range(l.map(r => r.cenas[n].intervalos.length)).meio, range(l.map(r => r.cenas[n].desenhos)).meio, v1(range(l.map(r => r.cenas[n].triangulos)).meio / 1e6), [...new Set(l.map(r => limitOf(r.cenas[n], r.telaVazia)))].join(' / ')]; })]);
  for (const [i, r] of m.repeticoes.entries()) { if (r.disputada) console.log(`run ${i + 1}: machine busy, CPU ${r.ocupacao.map(o => Math.round(o.processador * 100) + '%').join(' and ')}, GPU ${r.ocupacao.map(o => o.placa === null ? '?' : Math.round(o.placa * 100) + '%').join(' and ')}; other programs during the scenes, up to ${Math.round(Math.max(0, ...Object.values(r.cenas).map(c => c.alheio)) * 100)}% of the CPU`); for (const f of r.falhas) console.log(`run ${i + 1}: FAILURE ${f}`); }
}
function showComparison(a, b, c) {
  console.log(`\nA ${a.commit.pedido} ${a.commit.sha.slice(0, 8)} · B ${b.commit.pedido} ${b.commit.sha.slice(0, 8)}${a.commit.jogo === b.commit.jogo ? ' · the game is the same in both: any difference is noise' : ''}`);
  if (c.incompativel.length) { console.log('INCOMPATIBLE, no comparison:'); return table([['field', 'A', 'B'], ...c.incompativel]); }
  for (const t of c.avisos) console.log(`No verdict: ${t}.`);
  table([['ms; memory in MB', 'A', 'B', 'change', 'p', 'verdict'], ...c.linhas.map(l => [l.cena ? `${l.cena}, ${l.metrica}` : l.parte === 'memory' ? `memory, ${l.metrica}` : 'startup', F(l.a), F(l.b), l.muda === null ? '' : `${l.muda > 0 ? '+' : ''}${v1(l.muda * 100)}%`, l.p === null ? '' : l.p.toFixed(3).replace('.', ','), l.veredito])]);
}

function pedido(argv) {
  const texto = { type: 'string' }, { values } = parseArgs({ args: argv, options: { ...Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, texto])), rapida: { type: 'boolean' }, simulada: { type: 'boolean' } } }), o = { ...DEFAULTS, ...values.rapida && QUICK, ...values };
  const between = (nome, de, deadline, integer) => { const v = Number(o[nome]); if (!(v >= de && v <= deadline) || integer && !Number.isInteger(v)) throw new Refusal(2, `--${nome} goes from ${de} to ${deadline}${integer ? ', integer' : ''}`); return v; };
  const tela = /^(\d{3,4})x(\d{3,4})$/.exec(o.tela); if (!tela) throw new Refusal(2, '--tela is width x height, such as 1280x720'); if (!['livre', 'tela'].includes(o.ritmo)) throw new Refusal(2, '--ritmo is livre or tela');
  const cenas = SCENES.filter(c => c.nome.includes(o.cenas)).slice(0, o.rapida ? 2 : undefined); if (!cenas.length) throw new Refusal(2, 'No scene with that name. Available: ' + SCENES.map(c => c.nome).join(', '));
  const regua = hashOf(JSON.stringify([fs.readFileSync(path.join(HERE, 'pagina.js'), 'utf8'), String(inPage), cenas, CLOCK]));
  return { commits: o.commits.split(',').map(commit), vezes: between('vezes', 1, 10, true), cenas, simulada: !!o.simulada, rapida: !!o.rapida, prazo: between('espera', 0, 240) * 60000, saida: path.resolve(o.saida || path.join(CACHE, 'medidas', new Date().toISOString().slice(0, 19).replaceAll(':', '-'))),
    ajuste: { regua, cenas: cenas.map(c => c.nome).join(', '), largura: +tela[1], altura: +tela[2], escala: between('escala', .1, 1), qualidade: between('qualidade', 0, 2, true), ritmo: o.ritmo, aquece: between('aquece', 0, 60), mede: between('mede', 1, 60) } };
}

async function measure(argv) {
  const { commits, vezes, cenas, simulada, rapida, prazo, saida, ajuste } = pedido(argv), chromium = navegador(), deadline = Date.now() + prazo;
  const idle = async () => { let o = await occupancy(); while (isBusy(o) && Date.now() < deadline) { await wait(5000); o = await occupancy(); } return o; }, before = await idle();
  if (isBusy(before) && !rapida) throw new Refusal(3, `Machine busy: CPU ${Math.round(before.processador * 100)}%, GPU ${before.placa === null ? '?' : Math.round(before.placa * 100) + '%'}. Wait for the rest to finish.`);
  fs.mkdirSync(saida, { recursive: true });
  const ambiente = machine(), rodada = { id: randomUUID(), inicio: new Date().toISOString() }, sides = [];
  for (const [i, c] of commits.entries()) { const srv = await serve(gameFolder(c)); sides.push({ srv, arquivo: path.join(saida, `${i + 1}-${c.sha.slice(0, 8)}`), endereco: `http://127.0.0.1:${srv.address().port}`, m: { formato: FORMAT, commit: c, rodada, ambiente: { ...ambiente, janela: 'sem janela', simulada }, ajuste, repeticoes: [] } }); }
  try {
    if (vezes > 1) for (const l of sides) { console.log(`rehearsal ${l.m.commit.pedido}: opens once and discards it`); await runOnce({ chromium, endereco: l.endereco, ajuste, cenas: [], simulada }); }
    for (let v = 0; v < vezes; v++) for (const queue = v % 2 ? [...sides].reverse() : [...sides]; queue.length;) {
      const l = queue.shift();
      const o0 = await idle(), { navegador, versao, placa, compressao, celular, ...r } = await runOnce({ chromium, endereco: l.endereco, ajuste, cenas, simulada, fotos: v ? '' : l.arquivo }), readings = [o0, await occupancy()];
      const contended = readings.some(isBusy) || Object.values(r.cenas).some(c => c.alheio > BUSY.processador);
      if (contended && Date.now() < deadline) { l.m.refeitas = (l.m.refeitas || 0) + 1; console.log(`${v + 1} of ${vezes}  ${l.m.commit.pedido}: machine busy, trying again`); queue.unshift(l); continue; }
      if (r.abertura) { Object.assign(l.m.ambiente, { navegador, placa: placa.split(' · ')[0] }); l.m.commit.wasm = versao; } l.m.repeticoes.push({ ...r, placa, compressao, celular, ocupacao: readings, disputada: contended });
      fs.writeFileSync(l.arquivo + '.json', JSON.stringify(l.m)); console.log(`${v + 1} of ${vezes}  ${l.m.commit.pedido}: ${r.falhas.length ? 'FAILED' : 'ok'}`);
    }
  } finally { for (const l of sides) l.srv.close(); }
  for (const l of sides) show(l.m);
  if (sides.length === 2) { const c = compare(sides[0].m, sides[1].m); fs.writeFileSync(path.join(saida, 'comparacao.json'), JSON.stringify(c, null, 1)); showComparison(sides[0].m, sides[1].m, c); }
  console.log(`\nSaved to ${saida}`); return sides.some(l => l.m.repeticoes.some(r => r.falhas.length)) ? 1 : 0;
}

function compareFiles(argv) {
  const { values: o, positionals: l } = parseArgs({ args: argv, allowPositionals: true, options: { json: { type: 'string' } } }); if (l.length !== 2) throw new Refusal(2, USAGE);
  const [a, b] = l.map(f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (x) { throw new Refusal(2, `${f}: ${x.message}`); } }), c = compare(a, b);
  if (o.json) fs.writeFileSync(o.json, JSON.stringify(c, null, 1)); showComparison(a, b, c); return c.incompativel.length ? 5 : 0;
}

const [command, ...rest] = process.argv.slice(2);
try {
  if (command === 'mede') process.exitCode = await measure(rest); else if (command === 'compara') process.exitCode = compareFiles(rest); else throw new Refusal(2, USAGE);
} catch (x) { if (!(x instanceof Refusal) && !x.code?.startsWith('ERR_PARSE_ARGS')) throw x; console.error(x.message); process.exitCode = x.status ?? 2; }
