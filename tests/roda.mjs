import { spawn, execFileSync } from 'child_process'; import { createHash } from 'crypto'; import fs from 'fs'; import { createRequire } from 'module'; import net from 'net'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORTA = 8799, MINUTO = 60000;
const args = process.argv.slice(2), tem = o => args.includes(o), filtros = args.filter(a => !a.startsWith('--'));
const estranha = args.find(a => a.startsWith('--') && !['--tudo', '--de-novo', '--lista', '--exato', '--json'].includes(a));
if (estranha) sai(2, 'Opção desconhecida: ' + estranha);

function sai(codigo, recado) { if (recado) console.log(recado); process.exit(codigo); }
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const le = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const soma = s => createHash('sha256').update(s).digest('hex').slice(0, 20);

const T = (nome, arquivo, argumentos = [], mais = {}) => ({ nome, arquivo: 'tests/blood/' + arquivo, argumentos, vagas: 1, gb: 2.5, minutos: 10, ...mais });
const N = (nome, arquivo, mais = {}) => ({ nome, arquivo, no: ['--test'], argumentos: [], vagas: 1, gb: 0.5, minutos: 5, ...mais });
const CURTA = ['blood/mundo.json', 'blood/detalhe.bin', 'gente/gente.bin'], PACOTES = ['pac/D0.0', 'pac/D1.0'];
const abertura = (nome, argumentos, minutos) => ['', ' no celular'].map(c => T(nome + c, 'abertura.mjs', c ? ['--toque', ...argumentos] : argumentos, { vagas: 2, gb: 2.5, minutos }));
const COMPLETA = [...abertura('abertura completa', [], 60), ...abertura('abertura completa em pacotes', ['pac/'], 30)];
const RAPIDA = [...abertura('abertura curta', CURTA, 10), ...abertura('abertura curta em pacotes', PACOTES, 10)];
const FIXOS = [
  T('rede ruim', 'rede_ruim.mjs', [], { vagas: 3, gb: 5.5 }), T('horas', 'horas.mjs', [], { gb: 3 }), T('roubo em sala', 'roubo_sala.mjs', [], { sala: true, gb: 4.5 }), T('sala cruzada', 'sala_cruza.mjs', [], { sala: true, gb: 4.5 }), T('test hooks', 'test_hooks.mjs', [], { sala: true, gb: 3 }), T('room time', 'room_time.mjs', [], { sala: true, gb: 6 }), T('código da sala', 'codigo_sala.mjs', [], { sala: true, gb: 6 }), T('salas abertas', 'salas_abertas.mjs', [], { sala: true, gb: 6 }), T('graphics recovery alone', 'recovery.mjs', ['solo', 'unsafe', 'repeated', '--port=8792'], { portas: [8792], vagas: 2, gb: 5 }), T('graphics recovery with friends', 'recovery.mjs', ['room', 'full', 'stale', '--port=8793'], { portas: [8793], vagas: 2, gb: 6 }), T('tiro em veículo', 'tiro.mjs'), T('tiro em sala', 'tiro_sala.mjs', [], { sala: true, gb: 4.5 }), T('academia', 'academia.mjs', [], { sala: true, gb: 5 }),
  T('trânsito com carro parado', 'parado.mjs', ['24', '--ate=2']), T('benchmark', 'benchmark.mjs', [], { gb: 2 }), T('pausa', 'pausa.mjs'), T('slow shaders', 'slow_shaders.mjs', [], { gb: 3, usa: ['tests/blood/slow_gpu.mjs'] }), T('slow shaders on a phone', 'slow_shaders.mjs', ['--touch'], { gb: 3, usa: ['tests/blood/slow_gpu.mjs'] }), T('slow shaders in Leve', 'slow_shaders.mjs', ['--light'], { gb: 3, usa: ['tests/blood/slow_gpu.mjs'] }), T('stuck shaders', 'slow_shaders.mjs', ['--stuck'], { gb: 3, usa: ['tests/blood/slow_gpu.mjs'] }), ...['', ' on a phone'].map(c => T('loading screen' + c, 'loading_screen.mjs', c ? ['--touch', '--gpu=0'] : [], { gb: 3, usa: ['tests/blood/slow_gpu.mjs'] })), T('lost GPU', 'lost_gpu.mjs'), T('desbugar', 'desbuga.mjs', [], { vagas: 2, gb: 4 }), T('quadro dobrado', 'dobra.mjs', [], { vagas: 2 }), T('oficina', 'oficina.mjs', [], { sala: true, gb: 6.5 }), T('destruição', 'destroi.mjs', [], { sala: true, gb: 6.5 }), T('bebida', 'bebida.mjs', [], { gb: 5 }), T('buzina', 'buzina.mjs'), T('horn release', 'horn_release.mjs'), T('animal sounds', 'animal_sounds.mjs'), T('roubo', 'roubo.mjs'), T('parkour', 'parkour.mjs', [], { gb: 3 }), T('entrega', 'entrega.mjs'),
  T('android', 'android.mjs', [], { vagas: 2, gb: 4 }), T('árvores de perto', 'arvores.mjs', [], { vagas: 2, gb: 4 }), T('programas dos carros', 'trajes.mjs', [], { vagas: 2, gb: 4, minutos: 25 }), T('far vehicle colour', 'far_colour.mjs', [], { gb: 3 }), T('detalhe de longe', 'detalhe.mjs', [], { gb: 3 }), T('oficina no toque', 'oficina_toque.mjs', [], { gb: 3 }), T('waiting notice', 'waiting_notice.mjs', [], { gb: 3 }), T('pacotes', 'pacotes.mjs', [], { gb: 0.5 }),
  T('render worker', 'render_worker.mjs', [], { vagas: 3, gb: 5.5 }), T('opções', 'opcoes.mjs', [], { vagas: 2, gb: 4 }), T('menu', 'menu.mjs', [], { vagas: 2, gb: 4 }), T('mapa', 'mapa.mjs', [], { vagas: 2, gb: 4 }), T('mapa em sala', 'map_room.mjs', [], { sala: true, gb: 4.5 }), T('character screen', 'character.mjs', [], { vagas: 2, gb: 4 }), T('coleta', 'coleta.mjs', [], { vagas: 2, gb: 4 }), T('sessões no navegador', 'telemetria_sessoes.mjs', [], { portas: [8794] }), N('sessões no servidor', 'servidor/teste-telemetria-sessoes.mjs'), N('ambiente do navegador', 'tests/blood/ambiente.mjs'),
  T('telemetria', 'telemetria.mjs', ['--jogo'], { portas: [8795], gb: 4 }), N('servidor', 'servidor/teste.mjs', { sala: true }), N('telemetria no servidor', 'servidor/teste-telemetria.mjs', { pasta: 'servidor', portas: [8796, 8797], usa: ['servidor/telemetria.mjs', 'servidor/visit-lines.mjs'] }),
  N('visit report', 'tests/blood/visit.mjs'),
  N('executor: affected tests', 'tests/affected.test.mjs', { usa: ['tests', 'game/blood', 'game/js', 'servidor/src'] }),
  N('comparação de quadros', 'tests/quadros/teste.mjs', { usa: ['tests/quadros'] }), N('executor', 'tests/roda.teste.mjs', { vagas: 2, usa: ['tests/roda.mjs', 'tests/blood'] }),
  T('north corridor', 'north.mjs', [], { gb: 3 }), T('north corridor on a phone', 'north.mjs', ['--touch'], { gb: 3 }),
  T('programs on demand', 'on_demand.mjs', [], { gb: 3 }), T('programs on demand in Leve', 'on_demand.mjs', ['--light'], { gb: 3 }),
  ...fs.readdirSync(path.join(RAIZ, 'tests/propriedades')).filter(f => f.endsWith('.test.mjs')).map(f => N('propriedades: ' + f.slice(0, -9), 'tests/propriedades/' + f, { gb: 1, minutos: 10, usa: ['tests/propriedades', 'blood/jogo', 'pipeline/blood', 'pipeline/frota', 'pipeline/pack.mjs', 'pipeline/ground.mjs', 'pipeline/detail'] })),
];
if (tem('--json')) { console.log(JSON.stringify([...COMPLETA, ...RAPIDA, ...FIXOS])); process.exit(0); }

function carregamento() {
  const js = ['game/blood/index.html', 'game/blood/ponte.js', 'game/blood/rede.js', 'game/blood/ajudantes.js', 'game/blood/aperta.js', 'game/js/aperto.js', 'blood/jogo/aperto.blood'].map(f => le(f).replace(/\?v=[0-9a-f]*/g, ''));
  const pedidos = fs.readdirSync(path.join(RAIZ, 'blood/jogo')).filter(f => f.endsWith('.blood')).sort().flatMap(f => le('blood/jogo/' + f).split('\n').filter(l => !/^\s*\/\//.test(l) && /Pagina\.(pede|abre|fotos|cabe)|chegada|jogo_chegou|jogo_foto/.test(l)).map(l => f + l.trim()));
  return soma(JSON.stringify([js, pedidos, le('pipeline/blood/startup_files.json'), Object.keys(JSON.parse(le('pipeline/blood/packs.json'))), le('tests/blood/abertura.mjs')]));
}

const PASTA = process.env.LUDGERO_TESTES || (fs.existsSync('/mnt/project-files') ? '/mnt/project-files/testes' : path.join(os.homedir(), '.cache/ludgero-testes'));
const DEPENDE = le('servidor/published.txt').trim().split('\n');
const usados = t => [t.arquivo, ...(t.usa || [])], TESTES = [...new Set(['tests', ...FIXOS.flatMap(usados)])];
const semMudanca = () => !git('status', '--porcelain', '--', ...DEPENDE, ...TESTES, 'pipeline/blood'), limpo = semMudanca();
const arvore = (...l) => git('rev-parse', ...l.map(f => 'HEAD:' + f));
const CONTEUDO = arvore(...DEPENDE), COMMIT = git('rev-parse', '--short', 'HEAD');
const retrato = () => arvore(...DEPENDE, ...TESTES), RETRATO = retrato();
const GLOBAIS = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
const modulo = f => { const r = createRequire('/usr/lib/node_modules/'); return r(r.resolve(f, { paths: ['/usr/lib/node_modules', ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean), GLOBAIS] })); };
const playwright = () => { try { return modulo('playwright/package.json').version; } catch { return ''; } };
const MAQUINA = [process.platform, os.release(), process.arch, process.version, playwright()].join();
// Any of these changes what a test checks, so its result says nothing about an ordinary run.
const EXPERIMENT = ['LUDGERO_REV', 'LUDGERO_WASM', 'PONTE', 'SEMENTE', 'VEZES', 'RAIZ', 'PORTA', 'REDE', 'URL_', 'CHROME', 'PLAYWRIGHT'].filter(v => process.env[v]);
const BLOOD = arvore('blood'), chave = t => soma([CONTEUDO, BLOOD, MAQUINA, t.soma, ...t.argumentos].join('|'));
const ficha = k => path.join(PASTA, k + '.json');
const lido = k => { try { return JSON.parse(fs.readFileSync(ficha(k), 'utf8')); } catch { return null; } };
function anota(k, dados) {
  try { fs.mkdirSync(PASTA, { recursive: true }); const f = ficha(k), meio = `${f}.${process.pid}`; fs.writeFileSync(meio, JSON.stringify(dados)); fs.renameSync(meio, f); } catch (x) { console.log('Não consegui anotar o resultado:', x.message); }
}

const CARGA = 'carregamento-' + soma(MAQUINA + carregamento()), carga = lido(CARGA), completa = tem('--tudo') || !carga;
const todos = [...(completa ? COMPLETA : RAPIDA), ...FIXOS], escolhidos = todos.filter(t => !filtros.length || filtros.some(f => tem('--exato') ? t.nome === f || f === 'abertura' && t.nome.startsWith(f) : t.nome.includes(f)));
if (!escolhidos.length) sai(2, 'Nenhum teste com esse nome. Há: ' + todos.map(t => t.nome).join(', '));
const feitos = [], fila = []; for (const t of todos) t.soma = limpo ? arvore(...usados(t)) : '';
for (const t of escolhidos) { const r = limpo && !EXPERIMENT.length && !tem('--de-novo') && lido(chave(t)); if (r) feitos.push([t, r]); else fila.push(t); }

console.log(`Commit ${COMMIT}${limpo ? '' : ', com mudanças fora do commit: nada é aproveitado nem anotado'}${EXPERIMENT.length ? `. ${EXPERIMENT.join(', ')} set: nothing is reused or recorded` : ''}`);
console.log(completa ? `Abertura completa: ${tem('--tudo') ? 'foi pedida' : 'o carregamento mudou, ou ainda não passou inteiro'}.` : `Abertura curta: o carregamento é igual ao do ${carga.commit}, que passou na completa.`);
for (const [t, r] of feitos) console.log(`já passou  ${t.nome} (no ${r.commit}, em ${r.quando.slice(0, 16).replace('T', ' ')} UTC)`);
if (tem('--lista')) { for (const t of fila) console.log('rodaria    ' + t.nome); sai(0); }

const espera = ms => new Promise(r => setTimeout(r, ms)), vivos = new Set();
const mata = p => { try { process.kill(-p.pid, 'SIGKILL'); } catch { } };
function mataTudo(p) { // o servidor que um teste abre fica em outro grupo, fora do alcance de mata()
  const todos = execFileSync('ps', ['-axo', 'pid=,ppid=,pgid='], { encoding: 'utf8' }).trim().split('\n').map(l => l.trim().split(/ +/).map(Number)), meus = new Set([p.pid]);
  for (const m of meus) for (const [pid, pai] of todos) if (pai === m) meus.add(pid);
  for (const g of new Set(todos.filter(([pid]) => meus.has(pid)).map(l => l[2]))) mata({ pid: g });
}
const acaba = codigo => { for (const p of vivos) mataTudo(p); process.exit(codigo); };
process.on('SIGINT', () => acaba(130)); process.on('SIGTERM', () => acaba(143));
const REGISTROS = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-testes-'));
const ambiente = { ...process.env, WRANGLER_SEND_METRICS: 'false', SALA_PRONTA: '1', NODE_PATH: [process.env.NODE_PATH, GLOBAIS].filter(Boolean).join(path.delimiter) };

function abre(cmd, a, cwd, registro) {
  const saida = fs.openSync(registro, 'w'), p = spawn(cmd, a, { cwd, env: ambiente, detached: true, stdio: ['ignore', saida, saida] }); fs.closeSync(saida);
  vivos.add(p); p.fim = new Promise(r => { p.on('error', () => r(-1)); p.on('exit', c => { mata(p); vivos.delete(p); r(c ?? -1); }); }); return p;
}
async function roda(t, vez) {
  const registro = path.join(REGISTROS, `${t.nome.replace(/ /g, '-')}-${vez}.txt`), t0 = Date.now();
  const p = abre(process.execPath, [...(t.no || []), path.join(RAIZ, t.arquivo), ...t.argumentos], path.join(RAIZ, t.pasta || ''), registro); let estourou = false;
  const limite = setTimeout(() => { estourou = true; mataTudo(p); }, t.minutos * MINUTO), codigo = await p.fim; clearTimeout(limite);
  const texto = fs.readFileSync(registro, 'utf8'), vazio = t.arquivo.endsWith('abertura.mjs') && !/ [1-9]\d* para segurar/.test(texto), pulou = /^PULA/m.test(texto);
  const r = { ok: codigo === 0 && !vazio && !pulou, segundos: Math.round((Date.now() - t0) / 1000), registro, texto, motivo: estourou ? `passou de ${t.minutos} min` : codigo === 0 && vazio ? 'não segurou nenhum arquivo' : codigo === 0 && pulou ? 'pulou uma parte sem testar' : 'saiu com ' + codigo };
  console.log(`${r.ok ? 'ok        ' : 'RUIM      '} ${t.nome}, ${r.segundos} s${r.ok ? '' : ` (${r.motivo})`}${/^\d+ batidas em \d+/m.exec(texto)?.[0].replace(/^/, ', ') ?? ''}`); return r;
}
// The second pass of a complete startup holds only the files that failed: the others passed on this same commit. It stops at the first group that fails again.
// The whole test runs again when the first pass did not get to the end, or when a file was not held this time.
async function again(t) {
  const { texto } = resultado.get(t), files = [...texto.matchAll(/^RUIM (\/\S+) /gm)].map(m => m[1]);
  if (!COMPLETA.includes(t) || !files.length || +/^(\d+) travaram$/m.exec(texto)?.[1] !== files.length) return roda(t, 2);
  const options = t.argumentos.filter(a => a.startsWith('--')); let r;
  for (let i = 0; i < files.length; i += 4) {
    const group = files.slice(i, i + 4); r = await roda({ ...t, nome: `${t.nome}, files that failed ${i + 1} to ${i + group.length} of ${files.length}`, argumentos: [...options, ...group] }, 2);
    if (/^RUIM \//m.test(r.texto)) return r;
    if (!r.ok || !group.every(f => r.texto.includes(`\nok ${f} `))) return roda(t, 2);
  }
  return r;
}
const ocupada = porta => new Promise(r => { const s = net.connect(porta, '127.0.0.1'); s.on('connect', () => { s.destroy(); r(true); }); s.on('error', () => r(false)); });
async function conferePlaca() {
  let placa; try {
    const b = await modulo('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), p = await b.newPage();
    placa = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), x = g?.getExtension('WEBGL_debug_renderer_info'); return g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : 'sem WebGL2'; }); await b.close();
  } catch (x) { sai(2, 'O Chromium do Playwright não abriu: ' + x.message); }
  if (!/ANGLE Metal/.test(placa)) sai(2, `O Chromium não está pintando pelo Metal, e os testes de navegador só valem com ele, num Mac. Placa: ${placa}`);
}
const pasta = path.join(RAIZ, 'servidor');
function instalaServidor() {
  if (!fs.existsSync(path.join(pasta, 'node_modules/wrangler'))) { console.log('Instalando o servidor da sala'); execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: pasta, stdio: 'ignore' }); }
}
async function ligaSala() {
  const registro = path.join(REGISTROS, 'wrangler.txt'), p = abre(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(PORTA), '--persist-to', path.join(REGISTROS, 'estado')], pasta, registro);
  for (let i = 0; i < 120; i++) { if (p.exitCode !== null) break; if (await fetch(`http://localhost:${PORTA}/blood/`).then(r => r.ok, () => false)) return; await espera(500); }
  console.log(fs.readFileSync(registro, 'utf8').slice(-1500)); console.log('O servidor da sala não abriu.'); acaba(2);
}

let mudou = false;
function guarda(t, r) {
  if (EXPERIMENT.length) return;
  if (!r.ok) { fs.rmSync(ficha(chave(t)), { force: true }); if (COMPLETA.includes(t)) fs.rmSync(ficha(CARGA), { force: true }); return; }
  if (!limpo || mudou) return;
  if (!semMudanca() || retrato() !== RETRATO) { mudou = true; return console.log('Os arquivos mudaram durante a rodada: daqui em diante nada é anotado.'); }
  const dados = { commit: COMMIT, quando: new Date().toISOString() }; anota(chave(t), { teste: t.nome, ...dados, segundos: r.segundos });
  if (completa && COMPLETA.every(c => resultado.get(c)?.ok || feitos.some(([f]) => f === c))) anota(CARGA, dados);
}

function availableMemory() {
  if (process.platform === 'darwin') try { const share = +execFileSync('sysctl', ['-n', 'kern.memorystatus_level'], { encoding: 'utf8' }); if (share > 0) return os.totalmem() * share / 100; } catch { }
  return os.freemem();
}
const t0 = Date.now(), VAGAS = Math.max(2, +process.env.VAGAS || os.cpus().length), MEMORIA = Math.max(7, availableMemory() / 2 ** 30 * .85), resultado = new Map();
if (fila.some(t => t.sala || !t.no || t.nome.startsWith('propriedades'))) try { execFileSync(process.execPath, ['pipeline/blood/versao.mjs', '--confere'], { cwd: RAIZ, encoding: 'utf8', stdio: 'pipe' }); } catch (x) { sai(2, (x.stderr + x.stdout).trim()); }
const portas = new Set(fila.flatMap(t => [...(t.sala ? [PORTA] : []), ...(t.portas || [])]));
for (const p of portas) if (await ocupada(p)) sai(2, `A porta ${p} já está em uso. Fecha o wrangler que ficou aberto e roda de novo.`);
if (fila.some(t => !t.no && le(t.arquivo).includes('--use-angle=metal'))) await conferePlaca();
if (portas.size) instalaServidor();
if (fila.some(t => t.sala)) await ligaSala();
await new Promise(pronto => {
  let livres = VAGAS, sobra = MEMORIA, rodando = 0; const espera = [...fila].sort((a, b) => b.gb - a.gb);
  const passa = () => {
    for (let i = 0; i < espera.length;) {
      const t = espera[i]; if (rodando && (t.vagas > livres || t.gb > sobra)) { i++; continue; }
      espera.splice(i, 1); livres -= t.vagas; sobra -= t.gb; rodando++;
      roda(t, 1).then(r => { resultado.set(t, r); guarda(t, r); livres += t.vagas; sobra += t.gb; rodando--; passa(); });
    }
    if (!rodando && !espera.length) pronto();
  };
  passa();
});
const caidos = fila.filter(t => !resultado.get(t).ok), ruins = [], instaveis = [];
if (caidos.length) console.log('De novo, um de cada vez:');
for (const t of caidos) { const r = await again(t); (r.ok ? instaveis : ruins).push(t); }

for (const t of [...ruins, ...instaveis]) { const r = resultado.get(t); console.log(`\n${ruins.includes(t) ? 'FALHOU' : 'INSTÁVEL'}  ${t.nome} (${r.motivo})\n${r.texto.split('\n').filter(l => /RUIM|PULA|Error|not ok|travaram/.test(l)).slice(0, 8).join('\n') || r.texto.slice(-600)}\nregistro: ${r.registro}`); }
const s = Math.round((Date.now() - t0) / 1000), passaram = fila.length - ruins.length - instaveis.length;
console.log(`\n${ruins.length ? 'FALHOU' : instaveis.length ? 'INSTÁVEL' : 'PASSOU'}: ${passaram} passaram agora, ${feitos.length} já tinham passado, ${instaveis.length} instáveis, ${ruins.length} falharam. ${Math.floor(s / 60)} min ${s % 60} s.`);
acaba(ruins.length ? 1 : instaveis.length ? 3 : 0);
