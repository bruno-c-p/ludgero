import { execFileSync } from 'child_process'; import { createHash, randomUUID } from 'crypto'; import fs from 'fs'; import http from 'http'; import { createRequire } from 'module'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { parseArgs } from 'util';
import { FORMATO, MEMORIA, METRICAS, compara, faixa, limite } from './contas.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../..'), CACHE = path.join(os.tmpdir(), 'ludgero-quadros');
const CENAS = [
  { nome: 'praça de dia', x: 41, z: -28, yaw: 1.4, hora: 15 },
  { nome: 'praça à noite', x: 41, z: -28, yaw: 1.4, hora: 22 },
  { nome: 'avenida à noite', x: 60, z: -85, yaw: 2, hora: 22 },
  { nome: 'bairro à noite', x: -123.1, z: -429.7, yaw: .88, hora: 22 },
  { nome: 'correndo na praça', x: 41, z: 48, yaw: 2.3, hora: 15, jeito: 'corre' },
  { nome: 'dirigindo o Fusca', x: 60, z: -37, yaw: 1.4, hora: 15, jeito: 'dirige' },
  { nome: 'praça na chuva', x: 41, z: -28, yaw: 1.4, hora: 15, jeito: 'chuva' },
];
const PADRAO = { commits: 'HEAD', vezes: '5', aquece: '3', mede: '5', cenas: '', tela: '1280x720', escala: '1', qualidade: '1', ritmo: 'livre', espera: '0', saida: '' }, RAPIDA = { vezes: '1', aquece: '1', mede: '2' };
const RELOGIO = 1767182400000, OCUPADO = { processador: .35, placa: .3 };
const USO = `Uso:
  node tests/quadros/quadros.mjs mede [--commits=main,HEAD] [opções]
  node tests/quadros/quadros.mjs compara A.json B.json [--json=arquivo]

  --commits=A,B     commits ou ramos, medidos alternados (HEAD)
  --vezes=5         repetições de cada commit, até 10; menos de 5 não dá veredito
  --aquece=3        segundos pintados e jogados fora antes de medir cada cena
  --mede=5          segundos medidos em cada cena
  --cenas=noite     só as cenas com este texto no nome
  --tela=1280x720   tamanho da janela, com 1 ponto por pixel
  --escala=1        lado da cena sobre o lado da tela
  --qualidade=1     0 leve, 1 médio, 2 bonito
  --ritmo=livre     livre: um quadro por vez, até a placa terminar; tela: o intervalo entre quadros no ritmo da tela
  --espera=0        minutos que pode esperar, ao todo, pela máquina livre; também refaz a repetição disputada
  --saida=pasta     onde gravar os JSON e as fotos
  --rapida          confere o comando: 1 vez, 2 cenas, 1 s de aquecimento e 2 s medidos
  --simulada        placa simulada no processador; nunca dá veredito`;

class Recusa extends Error { constructor(codigo, recado) { super(recado); this.codigo = codigo; } }
const espera = ms => new Promise(r => setTimeout(r, ms)), soma = s => createHash('sha256').update(s).digest('hex').slice(0, 12), git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const v1 = x => x.toFixed(1).replace('.', ','), roda = (c, ...a) => { try { return execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } }, MAC = process.platform === 'darwin';

function commit(pedido) {
  let sha, jogo; try { sha = git('rev-parse', '--verify', `${pedido}^{commit}`); jogo = git('rev-parse', `${sha}:game`); git('cat-file', '-e', `${sha}:game/blood/medir.js`); } catch { throw new Recusa(2, `${pedido}: não é um commit com game/blood/medir.js`); }
  return { pedido, sha, jogo };
}
function pastaDoJogo({ jogo }) {
  const pasta = path.join(CACHE, jogo); if (fs.existsSync(pasta)) return pasta;
  const meio = `${pasta}.${process.pid}`, tar = `${meio}.tar`; fs.mkdirSync(meio, { recursive: true });
  git('archive', '-o', tar, jogo); execFileSync('tar', ['-xf', tar, '-C', meio]); fs.rmSync(tar); fs.renameSync(meio, pasta); return pasta;
}
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
async function serve(pasta) {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    if (u === '/favicon.ico' || u.startsWith('/sala/')) { r.writeHead(204); return r.end(); }
    const f = u === '/blood/medir.js' ? path.join(AQUI, 'pagina.js') : path.join(pasta, u);
    if (!f.startsWith(pasta + path.sep) && u !== '/blood/medir.js' || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r)); return srv;
}

const tempoDosNucleos = () => os.cpus().reduce(([livre, total], { times: t }) => [livre + t.idle, total + t.user + t.nice + t.sys + t.irq + t.idle], [0, 0]);
const usoDaPlaca = () => { const m = /"Device Utilization %"=(\d+)/.exec(roda('ioreg', '-r', '-d', '1', '-c', 'IOAccelerator')); return m ? m[1] / 100 : null; };
async function ocupacao() {
  const [l0, t0] = tempoDosNucleos(), placa = []; for (let i = 0; i < 4; i++) { await espera(300); if (MAC) placa.push(usoDaPlaca()); }
  const [l1, t1] = tempoDosNucleos(); return { processador: +(1 - (l1 - l0) / (t1 - t0)).toFixed(2), placa: faixa(placa)?.meio ?? null, carga: +os.loadavg()[0].toFixed(1) };
}
const ocupada = o => o.processador > OCUPADO.processador || o.placa > OCUPADO.placa;

function maquina() {
  const id = MAC && /"IOPlatformUUID" = "([^"]+)"/.exec(roda('ioreg', '-rd1', '-c', 'IOPlatformExpertDevice'))?.[1] || os.hostname(), pmset = MAC ? roda('pmset', '-g') : '';
  return { maquina: soma(id), processador: os.cpus()[0].model, nucleos: os.cpus().length, memoria: Math.round(os.totalmem() / 2 ** 30), sistema: `${os.platform()} ${os.release()} ${os.arch()}`, energia: MAC ? /AC Power/.test(roda('pmset', '-g', 'batt')) ? 'tomada' : 'bateria' : null, economia: /lowpowermode\s+1/.test(pmset) };
}

function navegador() {
  const pastas = ['/usr/lib/node_modules/', roda('npm', 'root', '-g').trim() + '/'];
  for (const p of pastas) try { return createRequire(p)('playwright').chromium; } catch { }
  throw new Recusa(2, 'Falta o Playwright: npm install -g playwright, ou NODE_PATH com a pasta dele.');
}
const PLACA_SIMULADA = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const naPagina = inicio => {
  let desde = null; window.RELOGIO = () => { desde = performance.now(); }; Date.now = () => inicio + (desde === null ? 0 : Math.round(performance.now() - desde));
  const daTela = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.RITMO ? window.RITMO(f) : daTela(f);
};
// `footprint` é a memória que o sistema cobra do processo; no Mac, a da placa entra na conta do processo da placa.
const pegada = pid => { const m = /Footprint: ([\d.]+) (KB|MB|GB)/.exec(MAC && pid ? roda('footprint', '-p', String(pid)) : ''); return m ? Math.round(m[1] * { KB: 1 / 1024, MB: 1, GB: 1024 }[m[2]]) : null; };
async function memoria(p, sistema, pagina) {
  await pagina.send('HeapProfiler.collectGarbage'); const { usedSize } = await pagina.send('Runtime.getHeapUsage'), { processInfo } = await sistema.send('SystemInfo.getProcessInfo'), maior = tipo => processInfo.filter(x => x.type === tipo).map(x => pegada(x.id)).reduce((a, b) => b === null ? a : Math.max(a ?? 0, b), null);
  return { js: Math.round(usedSize / 2 ** 20), wasm: Math.round(await p.evaluate(() => window.MEDIDA.wasm()) / 2 ** 20), pagina: maior('renderer'), placa: maior('GPU') };
}
const ritmoDaTela = () => new Promise(r => { const l = []; let antes = 0; const f = t => { if (antes) l.push(t - antes); antes = t; if (l.length < 60) requestAnimationFrame(f); else r(l.sort((a, b) => a - b)[30]); }; requestAnimationFrame(f); });

async function repeticao({ chromium, endereco, ajuste, cenas, simulada, fotos }) {
  const falhas = [], r = { inicio: new Date().toISOString(), falhas, telaVazia: null, abertura: null, memoria: {}, cenas: {} };
  const b = await chromium.launch({ channel: 'chromium', args: simulada ? PLACA_SIMULADA : [] });
  try {
    const p = await b.newPage({ viewport: { width: ajuste.largura, height: ajuste.altura }, deviceScaleFactor: 1 }); r.navegador = `Chromium ${b.version()}`; r.telaVazia = await p.evaluate(ritmoDaTela);
    await p.addInitScript(naPagina, RELOGIO); p.on('pageerror', x => falhas.push(String(x).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') falhas.push(`${m.text()} ${m.location().url}`.slice(0, 300)); }); p.on('crash', () => falhas.push('a página fechou sozinha'));
    const sistema = await b.newBrowserCDPSession(), pagina = await p.context().newCDPSession(p), marcos = {}; await p.exposeFunction('MARCO', async k => { const { processInfo: l } = await sistema.send('SystemInfo.getProcessInfo'); marcos[k] = { placa: l.find(x => x.type === 'GPU')?.cpuTime ?? null, nossos: l.reduce((s, x) => s + x.cpuTime, 0) * 1000, nucleos: tempoDosNucleos() }; });
    await p.goto(`${endereco}/blood/?medir&tempos&mudo&dobra=0&q=${ajuste.qualidade}&escala=${ajuste.escala}`); await p.waitForFunction('window.MEDIDA', null, { timeout: 180000, polling: 250 });
    Object.assign(r, await p.evaluate(() => { const { passa, wasm, ...m } = window.MEDIDA; return m; }));
    if (!simulada && /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(r.placa)) throw new Recusa(4, `Sem placa de vídeo real: ${r.placa}. Use --simulada para conferir só o comando.`);
    r.memoria.aberta = await memoria(p, sistema, pagina);
    for (const c of cenas) { try { const m = r.cenas[c.nome] = await p.evaluate(([c, a]) => window.MEDIDA.passa(c, a), [c, ajuste]); const { começa: a, termina: z } = marcos, total = z.nucleos[1] - a.nucleos[1]; m.processoDaPlaca = z.placa === null ? null : +((z.placa - a.placa) * 1000 / m.intervalos.length).toFixed(2); m.alheio = +Math.max(0, (total - z.nucleos[0] + a.nucleos[0] - z.nossos + a.nossos) / total).toFixed(2); } catch (x) { if (p.isClosed()) throw x; falhas.push(String(x.message).split('\n')[0]); continue; } if (fotos) await p.screenshot({ path: `${fotos}-${c.nome.replaceAll(' ', '-')}.png` }); }
    r.memoria.fim = await memoria(p, sistema, pagina);
  } catch (x) { if (x instanceof Recusa) throw x; falhas.push(String(x).slice(0, 300)); } finally { await b.close(); }
  return r;
}

const F = f => f ? `${v1(f.meio)} (${v1(f.de)}–${v1(f.ate)})` : 'não medido', tabela = linhas => { const L = linhas[0].map((_, i) => Math.max(...linhas.map(l => String(l[i]).length))); for (const l of linhas) console.log(l.map((c, i) => i ? String(c).padStart(L[i]) : String(c).padEnd(L[i])).join('  ')); };
function mostra(m) {
  const boas = m.repeticoes.filter(r => r.abertura), ab = f => F(faixa(boas.map(f)));
  console.log(`\n${m.commit.pedido} ${m.commit.sha.slice(0, 8)} · ${m.repeticoes.length} repetições${m.refeitas ? ` (mais ${m.refeitas} refeitas, máquina ocupada)` : ''} · ${m.ambiente.simulada ? 'PLACA SIMULADA, não vale como fluidez' : m.ambiente.placa} · ${m.ajuste.largura}×${m.ajuste.altura}, escala ${m.ajuste.escala}, qualidade ${m.ajuste.qualidade}, ritmo ${m.ajuste.ritmo}`);
  if (boas.length) { const etapas = Object.keys(boas[0].abertura.quando); console.log('Abertura em ms, contada desde o começo da página, mediana (menor–maior)'); tabela([['etapa', 'ms'], ...etapas.map(k => [k, ab(r => r.abertura.quando[k] ?? null)])]); }
  if (boas.length) { console.log('Memória em MB, mediana das repetições (menor–maior)'); tabela([['', 'cidade aberta', 'depois das cenas'], ...Object.entries(MEMORIA).map(([k, nome]) => [nome, ...['aberta', 'fim'].map(q => F(faixa(boas.map(r => r.memoria[q]?.[k] ?? null))))])]); }
  const nomes = [...new Set(m.repeticoes.flatMap(r => Object.keys(r.cenas)))]; if (!nomes.length) return;
  console.log('Execução em ms por quadro, mediana das repetições (menor–maior)');
  tabela([['cena', ...Object.keys(METRICAS), 'quadros', 'desenhos', 'M triângulos', 'limite'], ...nomes.map(n => { const l = m.repeticoes.filter(r => r.cenas[n]); return [n, ...Object.values(METRICAS).map(f => F(faixa(l.map(r => f(r.cenas[n]))))), faixa(l.map(r => r.cenas[n].intervalos.length)).meio, faixa(l.map(r => r.cenas[n].desenhos)).meio, v1(faixa(l.map(r => r.cenas[n].triangulos)).meio / 1e6), [...new Set(l.map(r => limite(r.cenas[n], r.telaVazia)))].join(' / ')]; })]);
  for (const [i, r] of m.repeticoes.entries()) { if (r.disputada) console.log(`repetição ${i + 1}: máquina ocupada, processador ${r.ocupacao.map(o => Math.round(o.processador * 100) + '%').join(' e ')}, placa ${r.ocupacao.map(o => o.placa === null ? '?' : Math.round(o.placa * 100) + '%').join(' e ')}; outros programas durante as cenas, até ${Math.round(Math.max(0, ...Object.values(r.cenas).map(c => c.alheio)) * 100)}% do processador`); for (const f of r.falhas) console.log(`repetição ${i + 1}: FALHA ${f}`); }
}
function mostraComparacao(a, b, c) {
  console.log(`\nA ${a.commit.pedido} ${a.commit.sha.slice(0, 8)} · B ${b.commit.pedido} ${b.commit.sha.slice(0, 8)}${a.commit.jogo === b.commit.jogo ? ' · o jogo é o mesmo nos dois: toda diferença é ruído' : ''}`);
  if (c.incompativel.length) { console.log('INCOMPATÍVEIS, sem comparação:'); return tabela([['campo', 'A', 'B'], ...c.incompativel]); }
  for (const t of c.avisos) console.log(`Sem veredito: ${t}.`);
  tabela([['ms; memória em MB', 'A', 'B', 'mudança', 'p', 'veredito'], ...c.linhas.map(l => [l.cena ? `${l.cena}, ${l.metrica}` : l.parte === 'memória' ? `memória, ${l.metrica}` : 'abertura', F(l.a), F(l.b), l.muda === null ? '' : `${l.muda > 0 ? '+' : ''}${v1(l.muda * 100)}%`, l.p === null ? '' : l.p.toFixed(3).replace('.', ','), l.veredito])]);
}

function pedido(argv) {
  const texto = { type: 'string' }, { values } = parseArgs({ args: argv, options: { ...Object.fromEntries(Object.keys(PADRAO).map(k => [k, texto])), rapida: { type: 'boolean' }, simulada: { type: 'boolean' } } }), o = { ...PADRAO, ...values.rapida && RAPIDA, ...values };
  const entre = (nome, de, ate, inteiro) => { const v = Number(o[nome]); if (!(v >= de && v <= ate) || inteiro && !Number.isInteger(v)) throw new Recusa(2, `--${nome} vai de ${de} a ${ate}${inteiro ? ', inteiro' : ''}`); return v; };
  const tela = /^(\d{3,4})x(\d{3,4})$/.exec(o.tela); if (!tela) throw new Recusa(2, '--tela é largura x altura, como 1280x720'); if (!['livre', 'tela'].includes(o.ritmo)) throw new Recusa(2, '--ritmo é livre ou tela');
  const cenas = CENAS.filter(c => c.nome.includes(o.cenas)).slice(0, o.rapida ? 2 : undefined); if (!cenas.length) throw new Recusa(2, 'Nenhuma cena com esse nome. Há: ' + CENAS.map(c => c.nome).join(', '));
  const regua = soma(JSON.stringify([fs.readFileSync(path.join(AQUI, 'pagina.js'), 'utf8'), String(naPagina), cenas, RELOGIO]));
  return { commits: o.commits.split(',').map(commit), vezes: entre('vezes', 1, 10, true), cenas, simulada: !!o.simulada, rapida: !!o.rapida, prazo: entre('espera', 0, 240) * 60000, saida: path.resolve(o.saida || path.join(CACHE, 'medidas', new Date().toISOString().slice(0, 19).replaceAll(':', '-'))),
    ajuste: { regua, cenas: cenas.map(c => c.nome).join(', '), largura: +tela[1], altura: +tela[2], escala: entre('escala', .1, 1), qualidade: entre('qualidade', 0, 2, true), ritmo: o.ritmo, aquece: entre('aquece', 0, 60), mede: entre('mede', 1, 60) } };
}

async function mede(argv) {
  const { commits, vezes, cenas, simulada, rapida, prazo, saida, ajuste } = pedido(argv), chromium = navegador(), limite = Date.now() + prazo;
  const livre = async () => { let o = await ocupacao(); while (ocupada(o) && Date.now() < limite) { await espera(5000); o = await ocupacao(); } return o; }, antes = await livre();
  if (ocupada(antes) && !rapida) throw new Recusa(3, `Máquina ocupada: processador ${Math.round(antes.processador * 100)}%, placa ${antes.placa === null ? '?' : Math.round(antes.placa * 100) + '%'}. Espera o resto terminar.`);
  fs.mkdirSync(saida, { recursive: true });
  const ambiente = maquina(), rodada = { id: randomUUID(), inicio: new Date().toISOString() }, lados = [];
  for (const [i, c] of commits.entries()) { const srv = await serve(pastaDoJogo(c)); lados.push({ srv, arquivo: path.join(saida, `${i + 1}-${c.sha.slice(0, 8)}`), endereco: `http://127.0.0.1:${srv.address().port}`, m: { formato: FORMATO, commit: c, rodada, ambiente: { ...ambiente, janela: 'sem janela', simulada }, ajuste, repeticoes: [] } }); }
  try {
    if (vezes > 1) for (const l of lados) { console.log(`ensaio ${l.m.commit.pedido}: abre uma vez e joga fora`); await repeticao({ chromium, endereco: l.endereco, ajuste, cenas: [], simulada }); }
    for (let v = 0; v < vezes; v++) for (const lados_ = v % 2 ? [...lados].reverse() : [...lados]; lados_.length;) {
      const l = lados_.shift();
      const o0 = await livre(), { navegador, versao, placa, compressao, celular, ...r } = await repeticao({ chromium, endereco: l.endereco, ajuste, cenas, simulada, fotos: v ? '' : l.arquivo }), ocup = [o0, await ocupacao()];
      const disputada = ocup.some(ocupada) || Object.values(r.cenas).some(c => c.alheio > OCUPADO.processador);
      if (disputada && Date.now() < limite) { l.m.refeitas = (l.m.refeitas || 0) + 1; console.log(`${v + 1} de ${vezes}  ${l.m.commit.pedido}: máquina ocupada, vai de novo`); lados_.unshift(l); continue; }
      if (r.abertura) { Object.assign(l.m.ambiente, { navegador, placa: placa.split(' · ')[0] }); l.m.commit.wasm = versao; } l.m.repeticoes.push({ ...r, placa, compressao, celular, ocupacao: ocup, disputada });
      fs.writeFileSync(l.arquivo + '.json', JSON.stringify(l.m)); console.log(`${v + 1} de ${vezes}  ${l.m.commit.pedido}: ${r.falhas.length ? 'FALHOU' : 'ok'}`);
    }
  } finally { for (const l of lados) l.srv.close(); }
  for (const l of lados) mostra(l.m);
  if (lados.length === 2) { const c = compara(lados[0].m, lados[1].m); fs.writeFileSync(path.join(saida, 'comparacao.json'), JSON.stringify(c, null, 1)); mostraComparacao(lados[0].m, lados[1].m, c); }
  console.log(`\nGravado em ${saida}`); return lados.some(l => l.m.repeticoes.some(r => r.falhas.length)) ? 1 : 0;
}

function comparaArquivos(argv) {
  const { values: o, positionals: l } = parseArgs({ args: argv, allowPositionals: true, options: { json: { type: 'string' } } }); if (l.length !== 2) throw new Recusa(2, USO);
  const [a, b] = l.map(f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (x) { throw new Recusa(2, `${f}: ${x.message}`); } }), c = compara(a, b);
  if (o.json) fs.writeFileSync(o.json, JSON.stringify(c, null, 1)); mostraComparacao(a, b, c); return c.incompativel.length ? 5 : 0;
}

const [comando, ...resto] = process.argv.slice(2);
try {
  if (comando === 'mede') process.exitCode = await mede(resto); else if (comando === 'compara') process.exitCode = comparaArquivos(resto); else throw new Recusa(2, USO);
} catch (x) { if (!(x instanceof Recusa) && !x.code?.startsWith('ERR_PARSE_ARGS')) throw x; console.error(x.message); process.exitCode = x.codigo ?? 2; }
