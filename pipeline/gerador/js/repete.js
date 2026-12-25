// O three guarda o último valor de cada número solto e não o manda de novo, mas não faz isso com as listas: as matrizes de sombra e os faróis iam inteiros para a placa a cada troca de
// programa, umas cem vezes por quadro, quase sempre com os mesmos números. No Safari cada comando atravessa para outro processo. O valor fica no programa até alguém mudar, então basta comparar.
export function semRepetir(gl) {
  const mudou = (l, v) => { const a = l.dado; if (!a || a.length !== v.length) { l.dado = Float32Array.from(v); return true; } for (let i = 0; i < v.length; i++) if (a[i] !== v[i]) { a.set(v); return true; } return false; };
  const f = gl.uniform4fv, m = gl.uniformMatrix4fv;
  gl.uniform4fv = (l, v) => { if (l && (v.length < 5 || mudou(l, v))) f.call(gl, l, v); };
  gl.uniformMatrix4fv = (l, t, v) => { if (l && (v.length < 17 || mudou(l, v))) m.call(gl, l, t, v); }; // valor sozinho o three já compara
}
