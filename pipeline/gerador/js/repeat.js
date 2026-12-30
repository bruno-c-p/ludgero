// three.js keeps the last value of each single number and does not send it again, but it does not do that for arrays: the shadow matrices and the headlights went whole to the GPU at every change of
// program, about a hundred times per frame, almost always with the same numbers. In Safari each command crosses to another process. The value stays in the program until someone changes it, so comparing is enough.
export function skipRepeatedUniforms(gl) {
  const changed = (l, v) => { const a = l.lastValue; if (!a || a.length !== v.length) { l.lastValue = Float32Array.from(v); return true; } for (let i = 0; i < v.length; i++) if (a[i] !== v[i]) { a.set(v); return true; } return false; };
  const f = gl.uniform4fv, m = gl.uniformMatrix4fv;
  gl.uniform4fv = (l, v) => { if (l && (v.length < 5 || changed(l, v))) f.call(gl, l, v); };
  gl.uniformMatrix4fv = (l, t, v) => { if (l && (v.length < 17 || changed(l, v))) m.call(gl, l, t, v); }; // three.js already compares single values
}
