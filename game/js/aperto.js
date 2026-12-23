// Arquivos apertados: baixa, abre o gzip e desfaz as diferenças que pipeline/aperta.mjs fez. O resultado é o arquivo original, byte por byte.
// Arquivo sem aperto, com ou sem gzip, passa direto. Formato: gzip('PLN1', u32 com o tamanho do JSON, JSON, dados); JSON = [[início, linhas, colunas, bytes por número], ...]
// não é setTimeout porque numa aba escondida cada um levaria um segundo
const canal = new MessageChannel(), VEZ = []; canal.port1.onmessage = () => VEZ.shift()(); const respira = () => new Promise(r => { VEZ.push(r); canal.port2.postMessage(0); });
export async function abre(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const z = await r.blob(), k = new Uint8Array(await z.slice(0, 2).arrayBuffer());
  const b = new Uint8Array(k[0] === 31 && k[1] === 139 ? await new Response(z.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await z.arrayBuffer());
  if (b[0] !== 80 || b[1] !== 76 || b[2] !== 78 || b[3] !== 49) return b;
  const n = new DataView(b.buffer).getUint32(4, true), L = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), s = b.subarray(8 + n), o = new Uint8Array(s); let t = performance.now();
  for (const [i, n, c, w] of L) { desfaz(s, o, i, n, c, w); if (performance.now() - t > 4) { await respira(); t = performance.now(); } } // com o jogo rodando, não segura o quadro
  return o;
}
// coluna por coluna, cada número é a diferença para o da linha anterior; os bytes baixos de tudo vêm antes dos altos
function desfaz(s, o, ini, n, c, w) {
  const N = n * c, T = w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array, d = ini % w ? new T(N) : new T(o.buffer, ini, N);
  for (let k = 0, j = ini; k < c; k++) for (let i = k, a = 0; i < N; i += c, j++) { a += w === 1 ? s[j] : w === 2 ? s[j] | s[j + N] << 8 : s[j] | s[j + N] << 8 | s[j + 2 * N] << 16 | s[j + 3 * N] << 24; d[i] = a; }
  if (ini % w) o.set(new Uint8Array(d.buffer), ini);
}
