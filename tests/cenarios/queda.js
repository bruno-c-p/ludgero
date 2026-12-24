// Robô das quedas: joga gente em volta da Matriz com sorteio fixo (soco, carro, moto, altura) e confere cada passo do corpo contra os triângulos desenhados na cena.
// Usa cena() e pertoDe() de robo.js, que não sabem nada de corpo.js. roboQueda({ semente, quedas, raio, cx, cz }) devolve os números e os piores pontos.
{
  // ponto mais perto num triângulo t (nove números) e a distância até ele
  const perto3 = (t, p) => {
    const s = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], A = [t[0], t[1], t[2]], B = [t[3], t[4], t[5]], C = [t[6], t[7], t[8]], ab = s(B, A), ac = s(C, A), ap = s(p, A), d1 = d(ab, ap), d2 = d(ac, ap); let u, v;
    const bp = s(p, B), d3 = d(ab, bp), d4 = d(ac, bp), cp = s(p, C), d5 = d(ab, cp), d6 = d(ac, cp), vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
    if (d1 <= 0 && d2 <= 0) u = v = 0; else if (d3 >= 0 && d4 <= d3) { u = 1; v = 0; } else if (d6 >= 0 && d5 <= d6) { u = 0; v = 1; } else if (vc <= 0 && d1 >= 0 && d3 <= 0) { u = d1 / (d1 - d3); v = 0; } else if (vb <= 0 && d2 >= 0 && d6 <= 0) { u = 0; v = d2 / (d2 - d6); } else if (va <= 0 && d4 >= d3 && d5 >= d6) { v = (d4 - d3) / (d4 - d3 + d5 - d6); u = 1 - v; } else { const k = 1 / (va + vb + vc); u = vb * k; v = vc * k; }
    return Math.hypot(...[0, 1, 2].map(i => A[i] + ab[i] * u + ac[i] * v - p[i]));
  };
  // o segmento de a até b atravessa o triângulo?
  const cruza = (t, a, b) => { const n = [t[9], t[10], t[11]], h = p => (p[0] - t[0]) * n[0] + (p[1] - t[1]) * n[1] + (p[2] - t[2]) * n[2], ha = h(a), hb = h(b); if (ha * hb >= 0) return false; const k = ha / (ha - hb), p = a.map((v, i) => v + (b[i] - v) * k); return perto3(t, p) < 1e-3; };
  // quanto a pior junta abriu, em metros
  const estica = (b, PAI, FILHO) => { let m = 0; const r = (q, i, k) => { const [x, y, z] = b.an.slice(k, k + 3), [a, d, c, w] = b.q.slice(i * 4, i * 4 + 4), u = 2 * (d * z - c * y), e = 2 * (c * x - a * z), t = 2 * (a * y - d * x); return [x + w * u + d * t - c * e, y + w * e + c * u - a * t, z + w * t + a * e - d * u]; }; for (let j = 0; j < PAI.length; j++) { const A = PAI[j], C = FILHO[j], a = r(b.q, A, j * 6), c = r(b.q, C, j * 6 + 3); m = Math.max(m, Math.hypot(...[0, 1, 2].map(k => b.x[A * 3 + k] + a[k] - b.x[C * 3 + k] - c[k]))); } return m; };
  // tem laje ou telhado em cima? Então o ponto pode ser dentro de um prédio, que é oco
  const coberto = (c, x, z, y) => pertoDe(c, x, z, .01, t => { if (Math.abs(t[10]) < .2 || t[13] < y + .5) return false; const h = t[1] - (t[9] * (x - t[0]) + t[11] * (z - t[2])) / t[10]; return h > y + .5 && perto3(t, [x, h, z]) < 1e-3; });
  window.roboQueda = async (o = {}) => {
    const { semente = 1, quedas = 60, raio = 110, cx = 20, cz = -40, dt = 1 / 30 } = o, { G, WW, P } = T, { tomba, quedas: Q } = await import(new URL('js/queda.js', location.href).href), { Ped } = await import(new URL('js/life.js', location.href).href), { ESFERAS, PAI, FILHO } = await import(new URL('js/boneco.js', location.href).href); let s = semente * 7919 + 13; const R = () => { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296; };
    const c = cena(cx, cz, raio + 20), n = { quedas: 0, passos: 0, fundo: 0, piorFundo: 0, enterra: 0, piorEnterra: 0, atravessa: 0, estica: 0, invalido: 0, naoPara: 0, ms: 0, pior: 0 }, onde = {}, marca = (k, b, v) => { const q = `${k} ${b.x[0].toFixed(0)},${b.x[2].toFixed(0)}`; (onde[q] ||= [0, 0])[0]++; onde[q][1] = Math.max(onde[q][1], v); }; for (const p of [...G.peds]) p.remove(); window.LIFE.maxP = -1; P.god = 1; Q.q = 2;
    for (let i = 0; i < quedas; i++) {
      const a = R() * 6.283, r = raio * Math.sqrt(R()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = WW.ground(x, z, WW.H(x, z) + 1, true); if (WW.surf(x, z) === 6 || dentro(c, x, z, y, .45) || coberto(c, x, z, y)) continue; n.quedas++; P.x = x + 6; P.z = z + 6; P.y = y + 30;
      const p = new Ped(x, z, { av: i % 15, s: 1 }, { path: null, yaw: R() * 6.283, y }), jeito = i % 4, d = R() * 6.283, v = [3, 9, 15, 4][jeito] * (.6 + R() * .6); p.y = y + (jeito === 3 ? 3 + R() * 5 : 0); p.h.g.position.set(x, p.y, z); p.h.g.rotation.set(0, p.yaw, 0); p.h.g.visible = true; p.h.update(dt, 'idle', 0); p.D = 8; if (jeito === 3 && c && dentro(c, x, z, p.y, .45)) { p.remove(); continue; }
      const m = tomba(p, { vx: Math.sin(d) * v, vy: [1, 2.5, 3, 0][jeito], vz: Math.cos(d) * v, wx: (R() - .5) * 8, wy: (R() - .5) * 6, wz: (R() - .5) * 8, semente: R() }); if (!m) { p.remove(); continue; } const b = m.b;
      for (let k = 0; k < 240 && !b.dorme; k++) {
        const antes = [b.x[0], b.x[1], b.x[2]], t = performance.now(); m.lat.length = 0; m.passo(dt); const e = performance.now() - t; n.ms += e; n.pior = Math.max(n.pior, e); n.passos++; const q = [b.x[0], b.x[1], b.x[2]]; if (!Number.isFinite(q[0] + q[1] + q[2])) { n.invalido++; break; }
        const est = estica(b, PAI, FILHO); if (est > .03) { n.estica++; marca('estica', b, est); }
        if (pertoDe(c, (q[0] + antes[0]) / 2, (q[2] + antes[2]) / 2, .5, t => cruza(t, antes, q))) { n.atravessa++; marca('atravessa', b, 1); }
        for (let j = 0; j < ESFERAS; j++) { const p = [b.c[j * 3], b.c[j * 3 + 1], b.c[j * 3 + 2]], r = b.er[j]; let f = 0; pertoDe(c, p[0], p[2], r, t => { if (t[12] > p[1] + r || t[13] < p[1] - r) return false; f = Math.max(f, r - perto3(t, p)); return false; }); if (f > .05 && k > 3) { n.fundo++; n.piorFundo = Math.max(n.piorFundo, f); marca('fundo', b, f); } const h = WW.ground(p[0], p[2], p[1] + .3, true) - (p[1] - r); if (h > .06 && k > 3) { n.enterra++; n.piorEnterra = Math.max(n.piorEnterra, h); marca('enterra', b, h); } }
      }
      if (!b.dorme) { n.naoPara++; marca('naoPara', b, b.agita); } p.remove(); m.fim();
    }
    for (const k in n) n[k] = +n[k].toFixed(3); n.ms = +(n.ms / n.passos).toFixed(3); return { ...n, onde: Object.entries(onde).sort((a, b) => b[1][0] - a[1][0]).slice(0, o.lista || 14).map(([k, v]) => `${k} x${v[0]} ${v[1].toFixed(2)}`) };
  };
}
return (async () => { const l = []; for (const semente of [1, 2, 3]) { const { onde, ...n } = await roboQueda({ semente, quedas: 90 }); l.push(`quedas, semente ${semente}: ` + JSON.stringify(n), '   ' + onde.slice(0, 6).join(' | ')); } return l.join('\n'); })();
