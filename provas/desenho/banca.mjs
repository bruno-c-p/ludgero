// Banca: roda o game/blood/jogo.wasm de verdade no node, com cada importação trocada por uma que anota o que veio.
// A tabela de objetos copia a de ponte.js (poe/tira, linha 53), para ver o mesmo número sendo reusado.
// Os arquivos pedidos saem de game/blood, abertos como a página abre sem ajudantes (ponte.js, infla e desaperta).
import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const JOGO = path.join(RAIZ, 'game/blood');

// pipeline/aperta.mjs ao contrário, como game/js/aperto.js (desfaz)
function planos(b) {
  if (b.length < 8 || b[0] !== 80 || b[1] !== 76 || b[2] !== 78 || b[3] !== 49) return b;
  const n = new DataView(b.buffer, b.byteOffset).getUint32(4, true), L = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), s = b.subarray(8 + n), o = new Uint8Array(s);
  for (const [ini, linhas, c, w] of L) {
    const N = linhas * c, T = w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array, d = new T(N);
    for (let k = 0, j = ini; k < c; k++) for (let i = k, a = 0; i < N; i += c, j++) { a += w === 1 ? s[j] : w === 2 ? s[j] | s[j + N] << 8 : s[j] | s[j + N] << 8 | s[j + 2 * N] << 16 | s[j + 3 * N] << 24; d[i] = a; }
    o.set(new Uint8Array(d.buffer), ini);
  }
  return o;
}
// ponte.js infla: abre o gzip só quando o tamanho do fim bate
function infla(b) {
  if (b[0] !== 31 || b[1] !== 139) return b;
  try { const r = gunzipSync(b); return new DataView(b.buffer, b.byteOffset + b.length - 4).getUint32(0, true) === (r.length >>> 0) ? new Uint8Array(r) : b; } catch { return b; }
}
const desaperta = b => planos(infla(b));

/** Lê um arquivo do jogo como a ponte entrega: nulo quando ele não existe aqui. */
function arquivo(u) {
  const [url, porta] = u.split('+');
  const f = path.join(JOGO, url);
  if (!existsSync(f)) return null;
  let b = new Uint8Array(readFileSync(f));
  if (!/^(piso|detalhe)\//.test(url)) b = url.endsWith('.perto.bin') ? desaperta(b) : infla(b);
  if (porta) {
    const g = path.join(JOGO, porta);
    if (existsSync(g)) { const c = desaperta(new Uint8Array(readFileSync(g))); const h = new Uint32Array([0x53415544, b.length]); b = Buffer.concat([Buffer.from(h.buffer), b, c]); }
  }
  return b;
}

/**
 * Cria a banca. `olho` recebe cada chamada: olho(nome, args, banca).
 * Devolve { e, jogo, quadro(), O, programas, ... }.
 */
export async function banca({ olho = () => {}, celular = 0, qualidade = 2, peso = 1, aperta = false } = {}) {
  const wasm = readFileSync(path.join(JOGO, 'jogo.wasm'));
  const mod = await WebAssembly.compile(wasm);
  const B = { O: [null], livre: [], programas: new Map(), pedidos: [], erros: [], fila: [], esperam: [], faltam: 0, agora: 0 };
  let e = null;
  const mem = () => e.memory.buffer;
  const u8 = (p, n) => new Uint8Array(mem(), p >>> 0, n >>> 0);
  const str = (p, n) => new TextDecoder().decode(u8(p, n));
  const poe = o => { const i = B.livre.pop() ?? B.O.length; B.O[i] = o; return i; };
  const tira = i => { const o = B.O[i]; if (i) { B.O[i] = null; B.livre.push(i); } return o; };
  B.poe = poe; B.tira = tira;
  const env = {};
  for (const imp of WebAssembly.Module.imports(mod)) env[imp.name] = (...a) => { olho(imp.name, a, B); return 0; };
  const cria = tipo => () => { const n = poe({ tipo, id: ++B.criados }); olho('cria', [tipo, n], B); return n; };
  B.criados = 0;
  const com = (nome, f) => { env[nome] = (...a) => { olho(nome, a, B); return f(...a); }; };
  com('gl_buffer', cria('buffer')); com('gl_vao', cria('vao')); com('gl_textura', cria('tex')); com('gl_alvo', cria('alvo'));
  com('gl_alvo_amostras', () => poe({ tipo: 'amostras' }));
  const programa = (a, b, c, d) => { const n = poe({ tipo: 'prog' }); B.programas.set(n, { v: str(a, b), f: str(c, d) }); return n; };
  com('gl_programa', programa); com('gl_pede_programa', programa); com('gl_programa_pronto', () => 1);
  // como ponte.js: cada nome é perguntado uma vez por programa
  const lugares = new Map();
  com('gl_uniforme', (p, a, n) => { const nome = str(a, n), o = B.O[p]; let l = lugares.get(o); if (!l) lugares.set(o, l = {}); if (!(nome in l)) l[nome] = poe({ tipo: 'uniforme', p, nome }); return l[nome]; });
  // por B.tira, para uma prova poder trocar
  const solta = i => B.tira(i);
  com('gl_apaga_buffer', solta); com('gl_apaga_vao', solta); com('gl_apaga_tex', solta); com('gl_apaga_alvo', solta); com('gl_apaga_amostras', solta);
  com('gl_aperta_camada', (t, c, s) => solta(s));
  com('gl_reserva_apertada', () => aperta ? 1 : 0);
  com('gl_sentido', x => x ? 1 : 0);
  com('gl_ponto_do_alvo', () => 255);
  com('pagina_agora', () => B.agora); com('pagina_data', () => 1.7e9); com('pagina_cabe', () => 1); com('pagina_celular', () => celular);
  com('pagina_fotos', () => B.faltam);
  com('pagina_pede', (id, p, n) => { const u = str(p, n); B.pedidos.push([id, u]); const b = arquivo(u); if (b) B.esperam.push([id, b]); else B.erros.push(['sem arquivo', id, u]); });
  // ponte.js pagina_pede_pontos: os pontos da foto, quatro bytes cada. O node não abre WebP; o Pillow abre
  com('pagina_pede_pontos', (id, p, n) => {
    const u = str(p, n), f = path.join(JOGO, u);
    const r = spawnSync('uv', ['run', '-q', '--with', 'pillow==11.0.0', 'python', '-I', '-c', 'import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGBA").tobytes())', f], { maxBuffer: 1 << 26 });
    if (r.status !== 0) { B.erros.push(['sem pontos', id, u, String(r.stderr)]); return; }
    B.esperam.push([id, new Uint8Array(r.stdout)]);
  });
  com('pagina_abre', (id, p, n) => { B.esperam.push([id, infla(u8(p, n).slice())]); });
  // a foto sobe para a textura t fora do quadro (ponte.js sobe), e só depois o jogo é avisado
  const foto = (id, p, n, t) => { B.faltam++; B.fila.push(() => { B.faltam--; olho('foto_subiu', [id, t], B); e.jogo_foto(B.jogo, id, 1); }); };
  com('pagina_pede_foto', foto); com('pagina_abre_foto', foto);
  e = (await WebAssembly.instantiate(mod, { env })).exports;
  e.__wasm_call_ctors?.();
  B.e = e; B.u8 = u8; B.str = str;
  B.jogo = e.jogo_novo();
  e.jogo_peso(B.jogo, peso);
  e.jogo_qualidade(B.jogo, qualidade);
  // ponte.js acolhe: entrega aos pedaços de 256 KB, só o que o jogo aceita agora
  const PEDACO = 1 << 18;
  B.acolhe = () => {
    e.jogo_baixou(B.jogo, B.pedidos.filter(([id]) => id < 21).length);
    for (let i = 0; i < B.esperam.length;) {
      const [id, d] = B.esperam[i]; if (!e.jogo_aceita(B.jogo, id)) { i++; continue; } B.esperam.splice(i, 1);
      const n = d.length, p = e.blood_alloc(PEDACO, 16) >>> 0;
      for (let k = 0; !k || k < n; k += PEDACO) { const m = Math.min(PEDACO, n - k); u8(p, m).set(d.subarray(k, k + m)); e.jogo_chegou(B.jogo, id, n, p, m); }
      e.blood_free(p, PEDACO);
    }
  };
  B.quadro = (dt = 1 / 60, W = 640, H = 360) => { for (const f of B.fila.splice(0)) f(); B.acolhe(); B.agora += dt * 1000; e.jogo_passo(B.jogo, dt, W, H); };
  B.numero = k => e.jogo_numero(B.jogo, k);
  return B;
}

/**
 * O caminho da página: abertura, a volta de aquecer com noite e dia (ponte.js aquece), o jogo aberto, o quadro dobrado (dobra.blood) e uma noite jogando.
 * Devolve o número de quadros.
 */
export function roteiro(B, { dobra = true } = {}) {
  const e = B.e, j = B.jogo;
  let q = abre(B);
  const hora = B.numero(29);
  e.jogo_tempo(j, -1, 22);
  for (let k = 0; k < 40; k++, q++) { if (k === 20) e.jogo_tempo(j, -1, hora); if (k % 5 === 0) e.jogo_olha(j, Math.PI / 2, 0); B.quadro(.001); }
  e.jogo_abriu(j); e.jogo_estado(j, 1);
  for (let k = 0; k < 30; k++, q++) { e.jogo_anda(j, 0, 1); B.quadro(); }
  if (dobra) { e.jogo_dobra(j, 1); for (let k = 0; k < 240 && !e.jogo_dobra_pronta(j); k++, q++) B.quadro(); for (let k = 0; k < 20; k++, q++) { e.jogo_olha(j, .05, 0); B.quadro(); } }
  e.jogo_tempo(j, -1, 22);
  for (let k = 0; k < 30; k++, q++) { e.jogo_olha(j, .1, 0); B.quadro(); }
  return q;
}

/** Roda a abertura até a cidade ficar pronta (jogo_numero 0 dá 1) ou acabar o tempo. */
export function abre(B, limite = 4000, ms = 40000) {
  const t = Date.now();
  let q = 0;
  for (; q < limite && Date.now() - t < ms; q++) { B.quadro(); if (B.numero(0) === 1 && !B.esperam.length && !B.fila.length) break; }
  return q;
}
