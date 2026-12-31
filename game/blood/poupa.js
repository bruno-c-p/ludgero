// Cada chamada da placa atravessa do jogo para outro processo do navegador, e no celular isso pesa mais que os pontos da tela.
export function cacheGlState(gl, enabled) {
  const raw = {}; for (const k of ['activeTexture', 'bindTexture', 'bindVertexArray', 'bindBuffer', 'useProgram', 'enable', 'disable', 'enableVertexAttribArray', 'vertexAttribPointer', 'vertexAttribDivisor', 'uniform4f', 'deleteTexture', 'deleteVertexArray', 'deleteBuffer', 'deleteProgram']) raw[k] = gl[k].bind(gl);
  if (!enabled) return (i, n, t, normalized, stride, offset, divisor) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, normalized, stride, offset); gl.vertexAttribDivisor(i, divisor); };
  let wantedUnit = 0, activeUnit = 0; const T0 = gl.TEXTURE0, textures = new Map(), applyUnit = () => { if (activeUnit !== wantedUnit) raw.activeTexture(T0 + (activeUnit = wantedUnit)); };
  gl.activeTexture = u => { wantedUnit = u - T0; };
  gl.bindTexture = (a, o) => { let l = textures.get(a); if (!l) textures.set(a, l = []); if (l[wantedUnit] === o) return; l[wantedUnit] = o; applyUnit(); raw.bindTexture(a, o); };
  for (const k of ['texParameteri', 'texParameterf', 'texStorage2D', 'texStorage3D', 'texImage2D', 'texImage3D', 'texSubImage2D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D', 'copyTexImage2D', 'copyTexSubImage2D', 'copyTexSubImage3D', 'generateMipmap', 'getTexParameter', 'getParameter']) { const v = gl[k].bind(gl); gl[k] = (...a) => { applyUnit(); return v(...a); }; }
  gl.deleteTexture = o => { for (const l of textures.values()) for (let i = 0; i < l.length; i++) if (l[i] === o) l[i] = undefined; raw.deleteTexture(o); };
  let vertexArray = null, buffer = null, attributes = []; const attributesByVertexArray = new WeakMap(), defaultAttributes = attributes;
  gl.bindVertexArray = o => { o ??= null; if (o === vertexArray) return; vertexArray = o; if (!o) attributes = defaultAttributes; else if (!(attributes = attributesByVertexArray.get(o))) attributesByVertexArray.set(o, attributes = []); raw.bindVertexArray(o); };
  gl.deleteVertexArray = o => { if (o && o === vertexArray) { vertexArray = null; attributes = defaultAttributes; } raw.deleteVertexArray(o); };
  gl.bindBuffer = (a, o) => { if (a === gl.ARRAY_BUFFER) { if (o === buffer) return; buffer = o; } raw.bindBuffer(a, o); };
  gl.deleteBuffer = o => { if (o === buffer) buffer = undefined; raw.deleteBuffer(o); };
  let program = null; gl.useProgram = p => { if (p !== program) raw.useProgram(program = p); };
  gl.deleteProgram = p => { if (p === program) program = undefined; raw.deleteProgram(p); };
  const toggles = new Map(); gl.enable = x => { if (toggles.get(x) !== true) { toggles.set(x, true); raw.enable(x); } }; gl.disable = x => { if (toggles.get(x) !== false) { toggles.set(x, false); raw.disable(x); } };
  const uniformValues = new WeakMap(); gl.uniform4f = (l, x, y, z, w) => { const v = uniformValues.get(l); if (!v) uniformValues.set(l, [x, y, z, w]); else { if (v[0] === x && v[1] === y && v[2] === z && v[3] === w) return; v[0] = x; v[1] = y; v[2] = z; v[3] = w; } raw.uniform4f(l, x, y, z, w); };
  return (i, n, t, normalized, stride, offset, divisor) => {
    const v = attributes[i] ||= { buffer: undefined, divisor: -1 };
    if (v.divisor < 0) raw.enableVertexAttribArray(i);
    if (v.buffer !== buffer || v.offset !== offset || v.stride !== stride || v.n !== n || v.t !== t || v.normalized !== normalized) { v.buffer = buffer; v.offset = offset; v.stride = stride; v.n = n; v.t = t; v.normalized = normalized; raw.vertexAttribPointer(i, n, t, normalized, stride, offset); }
    if (v.divisor !== divisor) raw.vertexAttribDivisor(i, v.divisor = divisor);
  };
}
