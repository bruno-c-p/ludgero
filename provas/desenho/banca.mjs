import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const JOGO = path.join(RAIZ, 'game/blood');

function undoPlanes(b) {
  if (b.length < 8 || b[0] !== 80 || b[1] !== 76 || b[2] !== 78 || b[3] !== 49) return b;
  const n = new DataView(b.buffer, b.byteOffset).getUint32(4, true), L = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), s = b.subarray(8 + n), o = new Uint8Array(s);
  for (const [start, rows, c, w] of L) {
    const N = rows * c, T = w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array, d = new T(N);
    for (let k = 0, j = start; k < c; k++) for (let i = k, a = 0; i < N; i += c, j++) { a += w === 1 ? s[j] : w === 2 ? s[j] | s[j + N] << 8 : s[j] | s[j + N] << 8 | s[j + 2 * N] << 16 | s[j + 3 * N] << 24; d[i] = a; }
    o.set(new Uint8Array(d.buffer), start);
  }
  return o;
}
function inflate(b) {
  if (b[0] !== 31 || b[1] !== 139) return b;
  try { const r = gunzipSync(b); return new DataView(b.buffer, b.byteOffset + b.length - 4).getUint32(0, true) === (r.length >>> 0) ? new Uint8Array(r) : b; } catch { return b; }
}
const decompress = b => undoPlanes(inflate(b));

function file(u) {
  const [url, door] = u.split('+');
  const f = path.join(JOGO, url);
  if (!existsSync(f)) return null;
  let b = new Uint8Array(readFileSync(f));
  if (!/^(piso|detalhe)\//.test(url)) b = url.endsWith('.perto.bin') ? decompress(b) : inflate(b);
  if (door) {
    const g = path.join(JOGO, door);
    if (existsSync(g)) { const c = decompress(new Uint8Array(readFileSync(g))); const h = new Uint32Array([0x53415544, b.length]); b = Buffer.concat([Buffer.from(h.buffer), b, c]); }
  }
  return b;
}

export async function banca({ olho = () => {}, celular = 0, qualidade = 2, peso = 1, aperta = false, engine = path.join(JOGO, 'jogo.wasm') } = {}) {
  const wasm = readFileSync(engine);
  const mod = await WebAssembly.compile(wasm);
  const B = { O: [null], livre: [], programas: new Map(), pedidos: [], erros: [], fila: [], esperam: [], faltam: 0, agora: 0 };
  let e = null;
  const mem = () => e.memory.buffer;
  const u8 = (p, n) => new Uint8Array(mem(), p >>> 0, n >>> 0);
  const str = (p, n) => new TextDecoder().decode(u8(p, n));
  const put = o => { const i = B.livre.pop() ?? B.O.length; B.O[i] = o; return i; };
  const take = i => { const o = B.O[i]; if (i) { B.O[i] = null; B.livre.push(i); } return o; };
  B.poe = put; B.tira = take;
  const env = {};
  for (const imp of WebAssembly.Module.imports(mod)) env[imp.name] = (...a) => { olho(imp.name, a, B); return 0; };
  const create = tipo => () => { const n = put({ tipo, id: ++B.criados }); olho('cria', [tipo, n], B); return n; };
  B.criados = 0;
  const withObserver = (name, f) => { env[name] = (...a) => { olho(name, a, B); return f(...a); }; };
  withObserver('gl_buffer', create('buffer')); withObserver('gl_vao', create('vao')); withObserver('gl_textura', create('tex')); withObserver('gl_alvo', create('alvo'));
  withObserver('gl_alvo_amostras', () => put({ tipo: 'amostras' }));
  const program = (a, b, c, d) => { const n = put({ tipo: 'prog' }); B.programas.set(n, { v: str(a, b), f: str(c, d) }); return n; };
  withObserver('gl_programa', program); withObserver('gl_pede_programa', program); withObserver('gl_programa_pronto', () => 1); withObserver('gl_programa_usable', () => 1);
  const locations = new Map();
  withObserver('gl_uniforme', (p, a, n) => { const name = str(a, n), o = B.O[p]; let l = locations.get(o); if (!l) locations.set(o, l = {}); if (!(name in l)) l[name] = put({ tipo: 'uniforme', p, nome: name }); return l[name]; });
  const release = i => B.tira(i);
  withObserver('gl_apaga_buffer', release); withObserver('gl_apaga_vao', release); withObserver('gl_apaga_tex', release); withObserver('gl_apaga_alvo', release); withObserver('gl_apaga_amostras', release);
  withObserver('gl_aperta_camada', (t, c, s) => release(s));
  withObserver('gl_reserva_apertada', () => aperta ? 1 : 0);
  withObserver('gl_sentido', x => x ? 1 : 0);
  withObserver('gl_ponto_do_alvo', () => 255);
  withObserver('pagina_agora', () => B.agora); withObserver('pagina_data', () => 1.7e9); withObserver('pagina_cabe', () => 1); withObserver('pagina_celular', () => celular);
  withObserver('pagina_fotos', () => B.faltam);
  withObserver('pagina_pede', (id, p, n) => { const u = str(p, n); B.pedidos.push([id, u]); const b = file(u); if (b) B.esperam.push([id, b]); else B.erros.push(['no file', id, u]); });
  withObserver('pagina_pede_pontos', (id, p, n) => {
    const u = str(p, n), f = path.join(JOGO, u);
    const r = spawnSync('uv', ['run', '-q', '--with', 'pillow==11.0.0', 'python', '-I', '-c', 'import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGBA").tobytes())', f], { maxBuffer: 1 << 26 });
    if (r.status !== 0) { B.erros.push(['no points', id, u, String(r.stderr)]); return; }
    B.esperam.push([id, new Uint8Array(r.stdout)]);
  });
  withObserver('pagina_abre', (id, p, n) => { B.esperam.push([id, inflate(u8(p, n).slice())]); });
  const floats = (d, f) => { const p = e.blood_alloc(Math.max(4, d.byteLength), 16) >>> 0; new Float32Array(mem(), p, d.length).set(d); f(p, d.length); e.blood_free(p, Math.max(4, d.byteLength)); };
  let caps = null; withObserver('pagina_caps_found', (p, n) => { caps = new Float32Array(mem(), p >>> 0, n >>> 0).slice(); });
  withObserver('pagina_find_caps', (id, p, n) => { const job = new Float32Array(mem(), p >>> 0, n >>> 0).slice(); B.fila.push(() => { floats(job, (p, n) => e.jogo_find_caps(p, n)); floats(caps, (p, n) => e.jogo_capped(B.jogo, id, p, n)); }); });
  const photo = (id, p, n, t) => { B.faltam++; B.fila.push(() => { B.faltam--; olho('foto_subiu', [id, t], B); e.jogo_foto(B.jogo, id, 1); }); };
  withObserver('pagina_pede_foto', photo); withObserver('pagina_abre_foto', photo);
  e = (await WebAssembly.instantiate(mod, { env })).exports;
  e.__wasm_call_ctors?.();
  B.e = e; B.u8 = u8; B.str = str;
  B.jogo = e.jogo_novo();
  e.jogo_peso(B.jogo, peso);
  e.jogo_qualidade(B.jogo, qualidade);
  const CHUNK = 1 << 18;
  B.acolhe = () => {
    e.jogo_baixou(B.jogo, B.pedidos.filter(([id]) => id < 21).length);
    for (let i = 0; i < B.esperam.length;) {
      const [id, d] = B.esperam[i]; if (!e.jogo_aceita(B.jogo, id)) { i++; continue; } B.esperam.splice(i, 1);
      const n = d.length, p = e.blood_alloc(CHUNK, 16) >>> 0;
      for (let k = 0; !k || k < n; k += CHUNK) { const m = Math.min(CHUNK, n - k); u8(p, m).set(d.subarray(k, k + m)); e.jogo_chegou(B.jogo, id, n, p, m); }
      e.blood_free(p, CHUNK);
    }
  };
  B.quadro = (dt = 1 / 60, W = 640, H = 360) => { for (const f of B.fila.splice(0)) f(); B.acolhe(); B.agora += dt * 1000; e.jogo_passo(B.jogo, dt, W, H); };
  B.numero = k => e.jogo_numero(B.jogo, k);
  return B;
}

export function roteiro(B, { dobra = true } = {}) {
  const e = B.e, j = B.jogo;
  let q = abre(B);
  const hour = B.numero(29);
  e.jogo_tempo(j, -1, 22);
  for (let k = 0; k < 40; k++, q++) { if (k === 20) e.jogo_tempo(j, -1, hour); if (k % 5 === 0) e.jogo_olha(j, Math.PI / 2, 0); B.quadro(.001); }
  e.jogo_abriu(j); e.jogo_estado(j, 1);
  for (let k = 0; k < 30; k++, q++) { e.jogo_anda(j, 0, 1); B.quadro(); }
  if (dobra) { e.jogo_dobra(j, 1); for (let k = 0; k < 240 && !e.jogo_dobra_pronta(j); k++, q++) B.quadro(); for (let k = 0; k < 20; k++, q++) { e.jogo_olha(j, .05, 0); B.quadro(); } }
  e.jogo_tempo(j, -1, 22);
  for (let k = 0; k < 30; k++, q++) { e.jogo_olha(j, .1, 0); B.quadro(); }
  return q;
}

export function abre(B, limit = 4000, ms = 40000) {
  const t = Date.now();
  let q = 0;
  for (; q < limit && Date.now() - t < ms; q++) { B.quadro(); if (B.numero(0) === 1 && !B.esperam.length && !B.fila.length) break; }
  return q;
}
