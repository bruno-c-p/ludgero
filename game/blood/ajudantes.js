const OPCAO = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
const PLN1 = 0x314E4C50;
function planos(d) {
  const h = new DataView(d.buffer, d.byteOffset, d.byteLength); if (d.length < 8 || h.getUint32(0, true) !== PLN1) return d;
  const n = h.getUint32(4, true), s = d.subarray(8 + n), v = s.slice();
  for (const [ini, linhas, cols, w] of JSON.parse(new TextDecoder().decode(d.subarray(8, 8 + n)))) {
    const total = linhas * cols, passo = cols * w; if (w !== 1 && w !== 2 && w !== 4) throw new Error('largura ' + w);
    for (let c = 0; c < cols; c++) {
      let a = 0, em = ini + c * w, i = ini + c * linhas; const fim = i + linhas;
      if (w === 1) for (; i < fim; i++, em += passo) { a = a + s[i] & 255; v[em] = a; }
      else if (w === 2) for (; i < fim; i++, em += passo) { a = a + (s[i] | s[i + total] << 8) & 65535; v[em] = a; v[em + 1] = a >> 8; }
      else for (; i < fim; i++, em += passo) { a = a + (s[i] | s[i + total] << 8 | s[i + 2 * total] << 16 | s[i + 3 * total] << 24) | 0; v[em] = a; v[em + 1] = a >> 8; v[em + 2] = a >> 16; v[em + 3] = a >> 24; }
    }
  }
  return v;
}
async function dado(b) {
  const k = new Uint8Array(await b.slice(0, 2).arrayBuffer()), z = k[0] === 31 && k[1] === 139;
  // vários gzip seguidos vão como estão, porque o programa os abre pelo lugar de cada um. Uns navegadores recusam, outros abrem o primeiro ou todos: o tamanho no fim do arquivo não bate
  let c; try { c = new Uint8Array(await (z ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))) : b).arrayBuffer()); if (z && new DataView(await b.slice(-4).arrayBuffer()).getUint32(0, true) !== c.length) return b; } catch { return b; }
  const v = planos(c); if (lean && v !== c) c.buffer.transfer?.(0); return v === c && !z ? b : v.buffer;
}
// A second copy of the game's program, with no game open and nothing shared, for work that needs only the numbers it is given.
let program = null, copy = null, found = null, lean = false;
function open() {
  const env = Object.fromEntries(WebAssembly.Module.imports(program).map(({ name }) => [name, () => 0]));
  env.pagina_caps_found = (p, n) => { found = new Float32Array(copy.memory.buffer, p >>> 0, n >>> 0).slice(); };
  copy = new WebAssembly.Instance(program, { env }).exports; copy.__wasm_call_ctors?.();
}
function caps(d) {
  if (!copy) open(); const p = copy.blood_alloc(d.byteLength, 16) >>> 0; new Float32Array(copy.memory.buffer, p, d.length).set(d);
  try { copy.jogo_find_caps(p, d.length); return found.buffer; } finally { copy.blood_free(p, d.byteLength); }
}
postMessage([0]);
onmessage = async ({ data: [k, o, b] }) => {
  if (o === 'program') { program = b; return; }
  if (o === 'lean') { lean = true; return; }
  let r = null; try { r = o === 'foto' ? await createImageBitmap(b, OPCAO) : o === 'caps' ? caps(b) : await dado(b); } catch { }
  postMessage([k, r], r && !(r instanceof Blob) ? [r] : []); if (lean && o === 'caps') b.buffer.transfer?.(0);
};
