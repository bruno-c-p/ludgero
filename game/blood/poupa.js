// Cada chamada da placa atravessa do jogo para outro processo do navegador, e no celular isso pesa mais que os pontos da tela.
// Aqui fica o que já está ligado, e o pedido repetido não sai. Vale para tudo que usa este `gl`, porque troca os métodos dele.
// ?sem=poupa deixa todos saírem, para medir.
export function poupa(gl, ligada) {
  const cru = {}; for (const k of ['activeTexture', 'bindTexture', 'bindVertexArray', 'bindBuffer', 'useProgram', 'enable', 'disable', 'enableVertexAttribArray', 'vertexAttribPointer', 'vertexAttribDivisor', 'uniform4f', 'deleteTexture', 'deleteVertexArray', 'deleteBuffer', 'deleteProgram']) cru[k] = gl[k].bind(gl);
  if (!ligada) return (i, n, t, norma, passo, off, copia) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norma, passo, off); gl.vertexAttribDivisor(i, copia); };
  // a unidade pedida só é ligada quando alguém vai mexer na textura dela
  let quer = 0, tem = 0; const T0 = gl.TEXTURE0, fotos = new Map(), ativa = () => { if (tem !== quer) cru.activeTexture(T0 + (tem = quer)); };
  gl.activeTexture = u => { quer = u - T0; };
  gl.bindTexture = (a, o) => { let l = fotos.get(a); if (!l) fotos.set(a, l = []); if (l[quer] === o) return; l[quer] = o; ativa(); cru.bindTexture(a, o); };
  for (const k of ['texParameteri', 'texParameterf', 'texStorage2D', 'texStorage3D', 'texImage2D', 'texImage3D', 'texSubImage2D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D', 'copyTexImage2D', 'copyTexSubImage2D', 'copyTexSubImage3D', 'generateMipmap', 'getTexParameter', 'getParameter']) { const v = gl[k].bind(gl); gl[k] = (...a) => { ativa(); return v(...a); }; }
  gl.deleteTexture = o => { for (const l of fotos.values()) for (let i = 0; i < l.length; i++) if (l[i] === o) l[i] = undefined; cru.deleteTexture(o); };
  let malha = null, buffer = null, atributos = []; const deMalha = new WeakMap(), semMalha = atributos;
  gl.bindVertexArray = o => { o ??= null; if (o === malha) return; malha = o; if (!o) atributos = semMalha; else if (!(atributos = deMalha.get(o))) deMalha.set(o, atributos = []); cru.bindVertexArray(o); };
  gl.deleteVertexArray = o => { if (o && o === malha) { malha = null; atributos = semMalha; } cru.deleteVertexArray(o); };
  gl.bindBuffer = (a, o) => { if (a === gl.ARRAY_BUFFER) { if (o === buffer) return; buffer = o; } cru.bindBuffer(a, o); };
  gl.deleteBuffer = o => { if (o === buffer) buffer = undefined; cru.deleteBuffer(o); };
  let programa = null; gl.useProgram = p => { if (p !== programa) cru.useProgram(programa = p); };
  gl.deleteProgram = p => { if (p === programa) programa = undefined; cru.deleteProgram(p); };
  const chaves = new Map(); gl.enable = x => { if (chaves.get(x) !== true) { chaves.set(x, true); cru.enable(x); } }; gl.disable = x => { if (chaves.get(x) !== false) { chaves.set(x, false); cru.disable(x); } };
  const quatro = new WeakMap(); gl.uniform4f = (l, x, y, z, w) => { const v = quatro.get(l); if (!v) quatro.set(l, [x, y, z, w]); else { if (v[0] === x && v[1] === y && v[2] === z && v[3] === w) return; v[0] = x; v[1] = y; v[2] = z; v[3] = w; } cru.uniform4f(l, x, y, z, w); };
  // o buffer pode ganhar dados novos: o atributo continua apontando para ele
  return (i, n, t, norma, passo, off, copia) => {
    const v = atributos[i] ||= { buffer: undefined, copia: -1 };
    if (v.copia < 0) cru.enableVertexAttribArray(i);
    if (v.buffer !== buffer || v.off !== off || v.passo !== passo || v.n !== n || v.t !== t || v.norma !== norma) { v.buffer = buffer; v.off = off; v.passo = passo; v.n = n; v.t = t; v.norma = norma; cru.vertexAttribPointer(i, n, t, norma, passo, off); }
    if (v.copia !== copia) cru.vertexAttribDivisor(i, v.copia = copia);
  };
}
