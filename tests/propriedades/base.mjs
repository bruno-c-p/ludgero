// O que os testes de propriedade usam: sorteio que se repete, o jogo.wasm rodando no node, sem navegador nem placa, e a sala sem o wrangler.
// LUDGERO_REV=<commit> troca os arquivos do jogo pelos daquele commit: com o pai do conserto, a propriedade tem que falhar.
// LUDGERO_WASM=<arquivo> usa outro jogo.wasm, para conferir com o defeito posto de volta à mão.
// PONTE=hoje, junto com ele, entrega os arquivos pela regra de hoje: sem isso, commit de antes do 9c194c7c para em todo lugar, e a falha não é a que se procura.
// SEMENTE=<n> repete um sorteio; VEZES=<n> multiplica quantos são.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { registerHooks } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { DatabaseSync } from 'node:sqlite';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), REV = process.env.LUDGERO_REV || '';
// só o que difere do commit sai do git: um processo por arquivo é lento
const mudou = new Set(REV ? execFileSync('git', ['diff', '--name-only', '--no-renames', REV, '--', 'game', 'servidor'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n') : []);
/** Um arquivo do repositório, do disco ou do commit de LUDGERO_REV. Nulo se não existe. */
export function le(f) {
  f = path.posix.normalize(f); if (!mudou.has(f)) { const c = path.join(RAIZ, f); return fs.existsSync(c) ? fs.readFileSync(c) : null; }
  try { return execFileSync('git', ['show', `${REV}:${f}`], { cwd: RAIZ, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
}

// ---- sorteio
const encolhe = new WeakSet(); // só o que saiu de `lista` pode ser encurtado: as outras têm tamanho certo
export class Sorte {
  constructor(s) { this.s = s >>> 0; }
  u() { let t = this.s = this.s + 0x6D2B79F5 >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  entre(a, b) { return a + this.u() * (b - a); }
  inteiro(a, b) { return a + Math.floor(this.u() * (b - a + 1)); }
  um(l) { return l[this.inteiro(0, l.length - 1)]; }
  sim(p = .5) { return this.u() < p; }
  lista(a, b, f) { const l = Array.from({ length: this.inteiro(a, b) }, () => f(this)); encolhe.add(l); return l; }
}
/** `gera(sorte)` faz o caso, `prova(caso)` lança se ele quebra a regra. Caso que veio de `lista` é encurtado antes de aparecer na falha. */
export async function paraTodo(vezes, gera, prova) {
  const fixa = process.env.SEMENTE, n = fixa ? 1 : Math.ceil(vezes * (+process.env.VEZES || 1));
  const quebra = async c => { try { await prova(c); return null; } catch (e) { return e; } };
  for (let i = 0; i < n; i++) {
    const semente = fixa ? +fixa : i * 7919 + 1; let caso = gera(new Sorte(semente)), erro = await quebra(caso); if (!erro) continue;
    if (encolhe.has(caso)) for (let p = caso.length >> 1, voltas = 0; p && voltas < 200; p = Math.min(p >> 1, caso.length)) for (let k = 0; k + p <= caso.length && voltas++ < 200;) { const menor = caso.toSpliced(k, p), e = await quebra(menor); if (e) { caso = menor; erro = e; } else k += p; }
    throw new Error(`SEMENTE=${semente} quebra com ${JSON.stringify(caso)?.slice(0, 1500)}\n${erro.stack || erro}`);
  }
}

// ---- jogo.wasm
const modulo = () => modulo.m ??= new WebAssembly.Module(process.env.LUDGERO_WASM ? fs.readFileSync(process.env.LUDGERO_WASM) : le('game/blood/jogo.wasm'));
// como `infla`, em ponte.js: vários gzip seguidos vão como vieram, porque o tamanho no fim não bate. O que vai fechado sai da própria ponte
const FECHADOS = new RegExp(/pagina_pede: .*?busca\(u\)\.then\(b => \/(.+?)\/\.test\(u\)/.exec(process.env.PONTE === 'hoje' ? fs.readFileSync(path.join(RAIZ, 'game/blood/ponte.js')) : le('game/blood/ponte.js'))?.[1].replaceAll('\\/', '/') || '^$');
const infla = b => { if (b[0] !== 31 || b[1] !== 139) return b; try { const r = zlib.gunzipSync(b); return b.readUInt32LE(b.length - 4) === r.length ? r : b; } catch { return b; } };
/** Abre o jogo até dar para jogar. `data` semeia a rua; `troca(endereco, bytes)` pode mudar o arquivo que chega.
 *  `e` são as funções exportadas, `n(k)` é jogo_numero, `passo(dt)` um quadro inteiro, `sai` o que o jogo mandou para a sala. */
export function abreJogo({ data = 1.79e9, celular = 1, peso = 2, troca = (_, b) => b } = {}) {
  let e, nid = 1, relogio = 1000; const fotos = [], pedidos = [], sai = [], relatos = [], textos = [], perdidos = [], U8 = () => new Uint8Array(e.memory.buffer), texto = (p, n) => Buffer.from(U8().subarray(p >>> 0, (p >>> 0) + n)).toString();
  const faz = {
    pagina_pede: (id, p, n) => { pedidos.push([id, texto(p, n).split('+')[0]]); },
    pagina_pede_pontos: id => { pedidos.push([id, '', new Uint8Array(4 * 2048 * 2048)]); }, // a máscara da mata é foto: vai vazia
    pagina_abre: (id, p, n) => { const b = Buffer.from(U8().subarray(p >>> 0, (p >>> 0) + n)); pedidos.push([id, '', b[0] === 31 && b[1] === 139 ? zlib.gunzipSync(b) : b]); },
    pagina_celular: () => celular, pagina_cabe: () => 1, gl_programa_pronto: () => 1, pagina_agora: () => relogio, pagina_data: () => data + relogio / 1000, pagina_fotos: () => fotos.length, pagina_pede_foto: id => { fotos.push(id); }, pagina_abre_foto: id => { fotos.push(id); }, pagina_envia: (p, n) => { sai.push(texto(p, n)); },
    pagina_texto: (k, p, n) => { textos[k] = texto(p, n); },
    pagina_relato: (k, p, n) => { relatos[k] = Array.from(new Float32Array(e.memory.buffer, p >>> 0, n)); },
  };
  const nada = () => 0, novo = () => nid++, dado = /^gl_(buffer|vao|textura|alvo|alvo_amostras|programa|pede_programa|uniforme)$/;
  e = new WebAssembly.Instance(modulo(), { env: Object.fromEntries(WebAssembly.Module.imports(modulo()).map(({ name }) => [name, faz[name] || (dado.test(name) ? novo : nada)])) }).exports; e.__wasm_call_ctors?.();
  const j = e.jogo_novo(), PEDACO = 1 << 18; let baixados = 0; e.jogo_peso?.(j, peso);
  const comBytes = (d, f) => { const p = e.blood_alloc(Math.max(d.length, 1), 16) >>> 0; U8().set(d, p); try { return f(p, d.length); } finally { e.blood_free(p, Math.max(d.length, 1)); } };
  const entrega = (id, d) => { for (let k = 0; !k || k < d.length; k += PEDACO) comBytes(d.subarray(k, k + PEDACO), (p, n) => e.jogo_chegou(j, id, d.length, p, n)); };
  const recebe = () => { for (const id of fotos.splice(0)) e.jogo_foto?.(j, id, 1); for (let i = 0; i < pedidos.length; i++) {
    const [id, u, b] = pedidos[i]; if (e.jogo_aceita && !e.jogo_aceita(j, id)) continue; pedidos.splice(i--, 1);
    let d = b || le(path.posix.join('game/blood', u)); if (!d) { perdidos.push(u); continue; } if (u && (d = troca(u, d)) && !FECHADOS.test(u)) d = infla(d); if (d) { entrega(id, d); baixados++; }
  } e.jogo_baixou?.(j, baixados); };
  // o relógio só anda com os quadros: o jogo divide o trabalho pelo tempo que passou, e numa máquina cheia cada volta sairia diferente
  const passo = (dt = 1 / 60) => { relogio += dt * 1000; recebe(); e.jogo_passo(j, dt, 832, 384); }, n = k => e.jogo_numero(j, k);
  /** Quadros até o lugar em volta estar montado. */
  const pronto = () => { for (let i = 0; n(0) !== 1; i++) { if (i > 900) throw new Error(`o jogo não ficou pronto: fase ${n(9)}, à espera de ${pedidos.slice(0, 5).map(p => p[1])}`); passo(.05); } };
  pronto(); const vai = (x, z, yaw = 0, hora = 15) => { e.jogo_vai(j, x, z, yaw, hora); passo(.05); pronto(); };
  return { e, j, n, passo, pronto, vai, comBytes, entrega, sai, relatos, textos, perdidos, recado: s => comBytes(Buffer.from(s), (p, t) => e.jogo_recado(j, p, t)), simula: (seg, dt = .05) => { for (let t = 0; t < seg; t += dt) e.jogo_simula(j, dt); } };
}

// ---- módulos da página e da sala
registerHooks({
  resolve: (s, c, segue) => s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : segue(s, c),
  load: (u, c, segue) => { const f = u.startsWith('file:') && path.relative(RAIZ, fileURLToPath(u)); if (!REV || !f || !/^(game|servidor)\//.test(f)) return segue(u, c); const b = le(f); if (!b) throw new Error(`${f} não existe em ${REV}`); return { format: 'module', source: b, shortCircuit: true }; },
});
export const importa = f => import(pathToFileURL(path.join(RAIZ, f)));
/** A sala de servidor/src/sala.js com banco de verdade e conexões de mentira. `entra(nome)` devolve o jogador; `msgs` é o que ele recebeu. */
export async function abreSala() {
  globalThis.WebSocketRequestResponsePair ??= class { }; const { Sala, PROTO } = await importa('servidor/src/sala.js'), db = new DatabaseSync(':memory:'), conexoes = new Set();
  const exec = (q, ...a) => { if (q.includes(';')) { db.exec(q); return []; } const c = db.prepare(q), r = /^\s*select/i.test(q) ? c.all(...a) : (c.run(...a), []); r.one = () => r[0]; return r; };
  const sala = new Sala({ storage: { sql: { exec } }, getWebSockets: () => [...conexoes], acceptWebSocket() { }, setWebSocketAutoResponse() { }, getWebSocketAutoResponseTimestamp: () => new Date() }, {});
  const entra = (n = 'J', extra = {}) => {
    let anexo = { i: 0 }; const msgs = [], ws = { readyState: 1, send: s => { msgs.push(JSON.parse(s)); }, close() { ws.readyState = 3; }, serializeAttachment: a => { anexo = structuredClone(a); }, deserializeAttachment: () => structuredClone(anexo) }; conexoes.add(ws);
    const diz = m => { if (ws.readyState === 1) sala.webSocketMessage(ws, typeof m === 'string' ? m : JSON.stringify(m)); }; diz({ t: 'oi', v: PROTO, n, a: 3, h: 19, c: 0, ...extra });
    return { ws, msgs, diz, get i() { return anexo.i; }, sai() { ws.readyState = 3; conexoes.delete(ws); sala.webSocketClose(ws, 1000); } };
  };
  return { sala, entra };
}
