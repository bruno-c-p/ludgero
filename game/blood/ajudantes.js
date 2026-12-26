// Roda fora da página (Worker), a pedido do ponte.js: abre fotos e desfaz o formato dos dados. Responde nulo quando não consegue, e aí a página faz.
const OPCAO = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
const PLN1 = 0x314E4C50;
/** O inverso de pipeline/aperta.mjs: cada tabela vem por coluna, em diferenças, com os bytes baixos antes dos altos. */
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
  const v = planos(c); return v === c && !z ? b : new Blob([v]);
}
postMessage([0]); // de pé
onmessage = async ({ data: [k, o, b] }) => {
  let r = null; try { r = o === 'foto' ? await createImageBitmap(b, OPCAO) : await dado(b); } catch { }
  postMessage([k, r], o === 'foto' && r ? [r] : []);
};
