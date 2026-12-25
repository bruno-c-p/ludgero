// Câmera de dentro: a cabeça de quem está no veículo, o painel que funciona, os retrovisores, a água no vidro e o terço balançando.
// Tudo o que é medida vem de Frota.vivo(nome) (campos explicados em pipeline/frota/dentro.js). Carro sem `vivo` ainda funciona: olho calculado do assento, sem painel nem espelho.
import { THREE, U, clamp, lerp, damp, wrapA, std } from './core.js'; import * as Frota from './frota/index.js'; import { W } from './world.js'; import { G } from './veh.js';
const V3 = THREE.Vector3, { sin, cos, PI } = Math, v3 = a => new V3().fromArray(a), A = new V3(), B = new V3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');
const OLHAR = [-.15, -.30]; // para onde se olha dirigindo, de carro e em duas rodas: abaixo do horizonte, para o painel e o guidão entrarem na parte de baixo da tela
// ---------- mostradores ----------
// cada estilo: fundo, tinta, cor do número, luz da noite, ponteiro
const ESTILO = {
  fusca: { fundo: '#0b0c0b', tinta: '#e9e6d6', luz: 0x9fd0a0, pont: 0xe9e6d6, fonte: '600 %px "Helvetica Neue",Arial,sans-serif' },
  mini: { fundo: '#0b0c0b', tinta: '#e9e6d6', luz: 0x9fd0a0, pont: 0xe9e6d6, fonte: '600 %px Arial,sans-serif' },
  hilux: { fundo: '#0d0f12', tinta: '#f0f1ee', luz: 0xf0a050, pont: 0xff3a10, fonte: '700 %px Arial,sans-serif' },
  gol: { fundo: '#101113', tinta: '#eceae2', luz: 0x86d89a, pont: 0xf0480c, fonte: '700 %px Arial,sans-serif' },
  focus: { fundo: '#0a0b0d', tinta: '#f1f2f2', luz: 0xff4a2a, pont: 0xff3a12, fonte: '600 %px Arial,sans-serif' },
  p307: { fundo: '#e4e5e1', tinta: '#1b1c1f', luz: 0xff9a4a, pont: 0xd4200c, fonte: '700 %px Arial,sans-serif' },
  sandero: { fundo: '#0d0e10', tinta: '#eceeef', luz: 0xff7a48, pont: 0xf1f1ec, fonte: '700 %px Arial,sans-serif', limpo: 1 },
  opala: { fundo: '#0b0c0b', tinta: '#ece9da', luz: 0x9fd0a0, pont: 0xf2a01a, fonte: '600 %px "Helvetica Neue",Arial,sans-serif', alto: 1 } // alto: hodômetro em cima; combustível e temperatura com nome e escala verde e vermelha
};
for (const k in Frota.FROTA) if (Frota.FROTA[k].mostrador) ESTILO[k] = Frota.FROTA[k].mostrador; // veículo novo traz o seu no próprio arquivo
const TEXTO = { vel: 'km/h', giro: 'x1000/min' }, LUZ = { pisca: [0x18ff50, '⇆'], farol: [0x2a62ff, ''], oleo: [0xff2a12, ''], bateria: [0xff2a12, ''], freio: [0xff2a12, ''] };
const Fc = {}; function face(m) {
  const k = [m.t, m.max, m.passo, m.estilo, m.a].join(); if (Fc[k]) return Fc[k]; const S = m.r > .03 ? 512 : 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), e = ESTILO[m.estilo] || ESTILO.gol, R = S / 2, [a0, a1] = m.a;
  g.translate(R, R); g.fillStyle = e.fundo; g.fillRect(-R, -R, S, S); g.strokeStyle = g.fillStyle = e.tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; const p = (a, r) => [sin(a) * r * R, -cos(a) * r * R], risco = (a, r0, r1, w) => { g.lineWidth = w * R; g.beginPath(); g.moveTo(...p(a, r0)); g.lineTo(...p(a, r1)); g.stroke(); };
  if (m.t === 'vel' || m.t === 'giro') {
    const n = Math.round(m.max / m.passo), s = m.t === 'giro' ? 5 : m.passo >= 20 ? 4 : 2; for (let i = 0; i <= n * s; i++) { const a = lerp(a0, a1, i / n / s); if (m.t === 'giro' && !e.limpo && i / s >= n - 1.5) g.strokeStyle = '#d8301a'; risco(a, i % s ? .86 : .80, .94, i % s ? .012 : .024); } g.strokeStyle = e.tinta;
    g.font = e.fonte.replace('%', R * (n > 8 ? e.limpo ? .135 : .155 : .18)); for (let i = e.limpo || e.alto || 0; i <= n; i++) g.fillText(String(i * m.passo), ...p(lerp(a0, a1, i / n), .64)); g.font = e.fonte.replace('%', R * .10); g.fillText(e.alto ? 'KM' : TEXTO[m.t], 0, m.t === 'vel' && m.estilo === 'fusca' || e.limpo ? -R * .30 : R * .34);
    if (m.t === 'vel' && !e.limpo) { const y = e.alto ? -R * .38 : R * .68; g.fillStyle = '#050505'; g.fillRect(-R * .24, y, R * .48, R * .14); g.fillStyle = e.tinta; g.font = e.fonte.replace('%', R * .12); g.fillText('0 7 3 4 1', 0, y + R * .075); }
  } else if (e.alto) { const ga = m.t === 'gas'; g.lineWidth = R * .13; for (const [a, b, cor] of ga ? [[0, .18, '#c8321c'], [.18, 1, '#4f9a4a']] : [[0, .8, '#4f9a4a'], [.8, 1, '#c8321c']]) { g.strokeStyle = cor; g.beginPath(); g.arc(0, 0, R * .74, lerp(a0, a1, a) - PI / 2, lerp(a0, a1, b) - PI / 2); g.stroke(); } g.strokeStyle = e.tinta; for (let i = 0; i <= 4; i++) risco(lerp(a0, a1, i / 4), .60, .84, i % 2 ? .03 : .06); g.font = e.fonte.replace('%', R * .26); g.fillText(ga ? 'COMB' : 'TEMP', 0, R * .36);
  } else { g.lineWidth = R * .05; g.beginPath(); g.arc(0, 0, R * .74, a0 - PI / 2, a1 - PI / 2); g.stroke(); for (let i = 0; i <= 4; i++) risco(lerp(a0, a1, i / 4), .56, .78, i % 2 ? .035 : .06); g.strokeStyle = '#d8301a'; g.beginPath(); m.t === 'gas' ? g.arc(0, 0, R * .74, a0 - PI / 2, lerp(a0, a1, .14) - PI / 2) : g.arc(0, 0, R * .74, lerp(a0, a1, .86) - PI / 2, a1 - PI / 2); g.stroke(); g.font = e.fonte.replace('%', R * .26); const [x, y] = p(a0, .86), [X, Y] = p(a1, .86); g.fillText(m.t === 'gas' ? 'R' : 'C', x * .62, y + R * .30); g.fillText(m.t === 'gas' ? 'M' : 'H', X * .62, Y + R * .30); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return Fc[k] = t;
}
// computador de bordo: cristal líquido (âmbar ou vermelho) com a gasolina e a temperatura em barras, o parcial e o total
const bordoT = {}, BORDO = { ambar: ['#d9640f', '#2b0e03'], vermelho: ['#190303', '#ff4426'] }; function bordo(cor = 'ambar') { // [fundo, tinta]
  if (bordoT[cor]) return bordoT[cor]; const c = document.createElement('canvas'); c.width = 256; c.height = 150; const g = c.getContext('2d'); g.fillStyle = BORDO[cor][0]; g.fillRect(0, 0, 256, 150); g.fillStyle = BORDO[cor][1]; for (const [x, n] of [[10, 5], [216, 4]]) for (let i = 0; i < 8; i++) { g.globalAlpha = i < n ? 1 : .22; g.fillRect(x, 100 - i * 12, 30, 7); } g.globalAlpha = 1; g.fillRect(13, 116, 20, 24); g.fillRect(222, 116, 20, 24);
  g.textAlign = 'right'; g.font = '700 40px "Courier New",monospace'; g.fillText('20.4', 200, 62); g.fillText('73412', 200, 122); g.font = '700 16px Arial,sans-serif'; g.textAlign = 'left'; g.fillText('km', 62, 62); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return bordoT[cor] = t;
}
// painel de cristal líquido laranja (C3): velocidade em números no meio, temperatura e gasolina em barras dos lados. Só redesenha quando o número muda
function lcd() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 144; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let kmh = -1;
  return { t, mostra(v) { if (v === kmh) return; kmh = v; g.fillStyle = '#0c0b0c'; g.fillRect(0, 0, 384, 144); g.fillStyle = '#e0702c'; g.fillRect(92, 6, 200, 132); g.fillStyle = '#ff5a1c'; for (const [x, d, n] of [[14, 1, 4], [326, -1, 5]]) for (let i = 0; i < 7; i++) { g.globalAlpha = i < n ? 1 : .18; g.fillRect(x + d * i * 3 + (d < 0 ? 12 : 0), 116 - i * 17, 34, 11); }
    g.globalAlpha = 1; g.fillStyle = '#2a0f05'; g.textAlign = 'right'; g.font = '700 88px "Courier New",monospace'; g.fillText(String(v), 236, 92); g.font = '700 17px Arial,sans-serif'; g.fillText('km/h', 284, 90); g.font = '700 22px "Courier New",monospace'; g.fillText('73412', 236, 126); t.needsUpdate = true; } };
}
// base virada para n, com o alto para cima; +x é a direita de quem olha
const vira = (o, c, n, d = 0) => { const z = v3(n).normalize(), x = new V3(0, 1, 0).cross(z).normalize(), y = new V3().crossVectors(z, x); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.position.fromArray(c).addScaledVector(z, d); return o; };
// ---------- retrovisor: uma textura por espelho; a cada quadro desenha-se um deles ----------
const TAM = [320, 480, 720], LONGE = [60, 90, 140], RITMO = [3, 2, 1]; let igual = false; export const espelhoIgual = v => { igual = v; }; /* no WebGPU cada programa é montado para o formato do alvo: com o mesmo da cena, entrar no carro não monta tudo de novo */ const rts = []; const ec = new THREE.PerspectiveCamera(40, 1, .06, 90), PMx = new THREE.Matrix4(), FRx = new THREE.Frustum();
export class Cabine {
  constructor(q) { this.q = q; this.g = null; this.v = null; this.y = this.p = 0; this.uy = this.up = 0; this.bal = [0, 0, 0, 0]; this.m = [0, 0, 0, 0, 0, 0]; this.vez = 0; this.fr = 0; this.liga = 0; }
  // entra no veículo v, no lugar n (0 dirige)
  entra(v, n, h) {
    this.sai(); this.v = v; this.n = n; this.h = h; const V = this.V = v.m.dentro ? Frota.vivo(v.m.dentro.nome) : null; this.y = this.p = this.lean = 0; this.uy = null; this.bal.fill(0); this.m.fill(0); this.vf = v.vf; h.semCabeca(1); h.mesh.frustumCulled = false; const D = this.duas = v.moto || v.bici ? 1 : 0; G.dentro = D ? 2 : 1; document.body.classList.toggle('dentro', !D); document.body.classList.toggle('capacete', !!D && !v.bici && !v.S.pedala); G.painel = V?.mostradores?.some(m => m.t === 'vel' || m.t === 'lcd') ? 1 : 0; document.body.classList.toggle('semrelogio', !G.painel);
    const L = v.m.lugares, l = L?.[n], o = this.olho = new V3(); if (V) { o.fromArray(V.olho); if (n) { const a = L[0]; o.x = l.em[0]; o.y += l.quadril - a.quadril - (n > 1 ? .02 : 0); o.z += l.em[2] - a.em[2]; } } else if (D) this.cabeca(1); else if (l) o.set(l.em[0], l.quadril + .73, l.em[2] - .01);
    this.g = new THREE.Group(); this.pont = []; this.lcd?.t.dispose(); this.lcd = null; this.luz = {}; this.esp = []; if (V) this.painel(V); v.m.body.add(this.g);
    if (V && v.m.u) { const u = v.m.u; u.uGota.value = .001; V.limpadores.forEach((l, i) => { u.uLp.value[i].set(...l.p, 0); u.uLe.value[i].set(...l.e, l.ang); u.uLn.value.fromArray(l.n); u.uLr.value.fromArray(l.r); }); }
  }
  sai() { if (!this.v) return; const v = this.v; this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); if (v.m.u?.uGota) v.m.u.uGota.value = 0; this.h.semCabeca(0); this.h.mesh.frustumCulled = true; this.v = this.g = null; G.dentro = G.painel = 0; document.body.classList.remove('dentro', 'capacete'); }
  // em duas rodas o corpo se mexe muito (deita na curva, abaixa correndo): o olho vai com a cabeça do boneco
  cabeca(dt) { const a = this.h.bone('head').getWorldPosition(B); this.v.m.body.worldToLocal(a); a.y += .099; a.z += .10; dt >= 1 ? this.olho.copy(a) : this.olho.lerp(a, 1 - Math.exp(-dt * 12)); }
  painel(V) {
    const g = this.g, add = o => { g.add(o); o.receiveShadow = true; return o; }; this.brilho = [];
    for (const m of V.mostradores || []) {
      if (m.t === 'luz') { const [cor] = LUZ[m.q] || LUZ.oleo, M = new THREE.MeshBasicMaterial({ color: cor }); M.cor = new THREE.Color(cor); this.luz[m.q] = M; vira(add(new THREE.Mesh(new THREE.CircleGeometry(m.r || .0032, 14), M)), m.c, m.n, .0006); continue; }
      if (m.t === 'lcd') { const l = this.lcd = lcd(), M = std({ map: l.t, emissiveMap: l.t, emissive: 0xffffff, emissiveIntensity: 0, roughness: .3 }, { key: 'mostrador' }); l.mostra(0); this.brilho.push(M); vira(add(new THREE.Mesh(new THREE.PlaneGeometry(m.w * 2, m.h * 2), M)), m.c, m.n, 0); continue; }
      if (m.t === 'bordo') { const M = std({ map: bordo(m.cor), emissiveMap: bordo(m.cor), emissive: 0xffffff, emissiveIntensity: 0, roughness: .3 }, { key: 'mostrador' }); this.brilho.push(M); vira(add(new THREE.Mesh(new THREE.PlaneGeometry(m.w * 2, m.h * 2), M)), m.c, m.n, 0); continue; }
      const e = ESTILO[m.estilo] || ESTILO.gol, t = face(m), M = std({ map: t, emissiveMap: t, emissive: e.luz, emissiveIntensity: 0, roughness: .75, envMapIntensity: .4 }, { key: 'mostrador' }); this.brilho.push(M); vira(add(new THREE.Mesh(new THREE.CircleGeometry(m.r, 48), M)), m.c, m.n, 0);
      const s = m.r, G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute([-.022 * s, -.20 * s, 0, .022 * s, -.20 * s, 0, .030 * s, 0, .03 * s, -.030 * s, 0, .03 * s, .006 * s, .84 * s, 0, -.006 * s, .84 * s, 0], 3)); G2.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5]); G2.computeVertexNormals();
      const Mp = std({ color: e.pont, emissive: e.pont, emissiveIntensity: 0, roughness: .5, side: THREE.DoubleSide }, { key: 'ponteiro' }); this.brilho.push(Mp); const eixo = vira(new THREE.Group(), m.c, m.n, .0035), pt = new THREE.Mesh(G2, Mp), cub = new THREE.Mesh(new THREE.CylinderGeometry(s * .10, s * .12, .003, 20).rotateX(PI / 2), std({ color: 0x0c0c0d, roughness: .4 }, { key: 'cubo' })); eixo.add(pt, cub); g.add(eixo); this.pont.push({ m, pt, x: 0 });
    }
    if (V.espelhos) V.espelhos.slice(0, 3).forEach((m, i) => { const w = Math.round(TAM[this.q] * (i ? .5 : 1)), al = Math.round(w * m.h / m.w); if (!rts[i] || rts[i].width !== w || rts[i].height !== al) { rts[i]?.dispose(); rts[i] = new THREE.WebGLRenderTarget(w, al, { ...(igual && this.q < 2 ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }), samples: this.q || igual ? 2 : 0 }); } const N = m.o ? 40 : 1, P = [0, 0, 0], T2 = [.5, .5], I = [], pts = m.o ? Array.from({ length: N }, (_, k) => [cos(k / N * 2 * PI), sin(k / N * 2 * PI)]) : cantos(m); for (const [x, y] of pts) { P.push(x * m.w, y * m.h, 0); T2.push(.5 - x * .5, .5 + y * .5); } for (let k = 0; k < pts.length; k++) I.push(0, k + 1, (k + 1) % pts.length + 1);
        const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G3.setAttribute('uv', new THREE.Float32BufferAttribute(T2, 2)); G3.setIndex(I); const M = new THREE.MeshBasicMaterial({ map: rts[i].texture, color: 0xd6dcda }); vira(this.g.add(new THREE.Mesh(G3, M)) && this.g.children.at(-1), m.c, m.n, .0012); this.esp.push({ m, rt: rts[i], o: this.g.children.at(-1), novo: 1 }); });
    if (V.pendura) this.terco(V.pendura);
  }
  terco(c) { // terço de madeira no retrovisor
    const g = this.pd = new THREE.Group(), con = new THREE.InstancedMesh(new THREE.SphereGeometry(.0034, 8, 6), std({ color: 0x4a2412, roughness: .35 }, { key: 'terco' }), 40), M = new THREE.Matrix4(); g.position.fromArray(c); let n = 0; const poe = (x, y, z = 0) => con.setMatrixAt(n++, M.makeTranslation(x, y, z));
    for (let i = 0; i < 33; i++) { const t = (i + .5) / 33, a = t * 2 * PI; poe(sin(a) * .017 * Math.sqrt(1 - Math.abs(cos(a)) * .3), -.055 + cos(a) * .055, sin(a * 3) * .001); } for (let i = 0; i < 4; i++) poe(0, -.116 - i * .008); con.count = n; con.frustumCulled = false; g.add(con);
    const cr = std({ color: 0xb9bcc0, roughness: .28, metalness: 1 }, { key: 'cruz' }); for (const [w, h, y] of [[.004, .030, -.161], [.018, .004, -.155]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .0025), cr); b.position.y = y; g.add(b); } this.g.add(g);
  }
  // posição da câmera; I.yaw e I.pitch seguem mandando, mas aqui valem em relação ao carro
  camera(cam, I, dt, livre, sh) {
    const v = this.v, b = v.m.body, m = this.m; v.m.g.updateMatrixWorld(true); if (this.duas) { this.h.g.updateMatrixWorld(true); this.cabeca(dt); } if (this.uy === null) { I.yaw = v.yaw; I.pitch = this.p = OLHAR[this.duas]; } else { this.y = clamp(this.y + wrapA(I.yaw - this.uy), -2.75, 2.75); this.p = clamp(this.p + I.pitch - this.up, -1.05, .8); }
    if (!livre && this.uy !== null) { const alvo = clamp(v.steer * .30 + v.yr * .10, -.28, .28) * clamp(v.vf / 4, -.3, 1), k = 1 - Math.exp(-dt * (v.speed > 1.5 ? 3.6 : 1.6)); this.y += (alvo - this.y) * k; this.p += (OLHAR[this.duas] - this.p) * k; }
    // a cabeça vai para o lado contrário da força: freia e ela cai para a frente, faz curva e ela sai para fora
    if (dt > 0) { const af = clamp((v.vf - this.vf) / dt, -14, 10), al = clamp(v.yr * v.vf, -11, 11); this.vf = v.vf; const alvo = [-al * .0032, -clamp(v.bh || 0, -.08, .08) * .55, -af * .0045], n = Math.min(4, Math.ceil(dt / .012)), h = dt / n; for (let s = 0; s < n; s++) for (let i = 0; i < 3; i++) { m[i + 3] += ((alvo[i] - m[i]) * 130 - m[i + 3] * 15) * h; m[i] += m[i + 3] * h; } }
    const o = A.copy(this.olho), a = Math.abs(this.y), tras = clamp((a - 1.2) / 1.2); o.x += clamp(m[0], -.05, .05) - Math.sign(this.y) * tras * (this.n ? .03 : .10) * (this.olho.x * this.y > 0 ? -.5 : 1); o.y += clamp(m[1], -.03, .03); o.z += clamp(m[2], -.05, .06) + tras * .05; if (sh > .01) { o.x += (Math.random() - .5) * sh * .05; o.y += (Math.random() - .5) * sh * .05; }
    b.localToWorld(o); b.getWorldQuaternion(Q); // o olho segura um pouco o horizonte
    E.setFromQuaternion(Q, 'YXZ'); E.z *= this.duas ? .5 : .75; if (this.duas) E.x += (v.emp || 0) * .55; /* no grau a cabeça abaixa para enxergar a rua */ Q.setFromEuler(E); E.set(this.p, this.y + PI, m[0] * .5); Q.multiply(Q2.setFromEuler(E)); cam.position.copy(o); cam.quaternion.copy(Q); cam.updateMatrixWorld(); I.yaw = this.uy = wrapA(v.yaw + this.y); I.pitch = this.up = this.p; G.camYaw = I.yaw;
  }
  update(dt) {
    const v = this.v, u = v.m.u, V = this.V; if (!V) return; const on = v.drv && v.dmg < 1 ? 1 : 0, hl = u.uHL.value, noite = Math.max(hl, 0); this.liga = damp(this.liga, on, 4, dt); u.uGota.value = Math.max(.001, clamp(U.uWet.value * 1.15)); u.uLf.value = this.v.limpa || 0; if (!v.limpa) u.uLf.value = -1;
    const val = m => m.t === 'vel' ? v.speed * 3.6 / m.max : m.t === 'giro' ? (.09 + v.rpm * .78) * this.liga : m.t === 'gas' ? .68 * this.liga : (.30 + v.dmg * .6) * this.liga;
    this.lcd?.mostra(Math.round(v.speed * 3.6 * this.liga)); for (const p of this.pont) { p.x = damp(p.x, clamp(val(p.m), 0, 1.03), p.m.t === 'giro' ? 14 : p.m.t === 'vel' ? 9 : 2, dt); const [a, b] = p.m.a, tr = p.m.t === 'vel' && v.speed > 3 ? sin(G.time * 31) * .004 : 0; p.pt.rotation.z = -lerp(a, b, p.x) + tr; }
    this.brilho.forEach(M => M.emissiveIntensity = noite * .95); const L = this.luz, li = (q, k) => { const M = L[q]; if (M) M.color.copy(M.cor).multiplyScalar(k ? .9 + 1.2 * (1 - U.uNight.value) : .035 + .04 * (1 - U.uNight.value)); }; li('farol', hl > .5); li('oleo', !on || v.dmg > .7); li('bateria', !on || v.dmg > .85); li('freio', v.hb); li('pisca', 0);
    if (this.pd) { const b = this.bal, l = .13, af = clamp(-this.m[2] / .0045, -10, 10), al = clamp(-this.m[0] / .0032, -10, 10); const n = Math.min(4, Math.ceil(dt / .012)) || 1, h = dt / n; for (let s = 0; s < n; s++) { b[2] += (-9.8 / l * (sin(b[0]) + af / 9.8 * .5) - b[2] * 1.6 + (Math.random() - .5) * v.speed * .9) * h; b[3] += (-9.8 / l * (sin(b[1]) - al / 9.8 * .5) - b[3] * 1.6 + (Math.random() - .5) * v.speed * .9) * h; b[0] = clamp(b[0] + b[2] * h, -.9, .5); b[1] = clamp(b[1] + b[3] * h, -.9, .9); } this.pd.rotation.set(-b[0] - (v.pitch || 0) * -1, 0, b[1]); }
  }
  // chamado antes do desenho da tela: um espelho por vez, e só o que está à vista
  espelhos(R, sc, cam, fr) {
    if (!this.esp.length || this.fr++ % RITMO[this.q] && !this.esp[0].novo) return; const L = this.esp.filter(e => e.novo || fr.intersectsObject(e.o)); if (!L.length) return; const b = this.v.m.body, rq = R.getRenderTarget(), sa = R.shadowMap.autoUpdate, far = LONGE[this.q];
    for (const e of L[0].novo ? L : [L[this.vez++ % L.length]]) {
      e.novo = 0; const { m } = e, [l, c, f] = m.olha, s = Math.sign(m.c[0]) || 1, a = l * PI / 180, p = c * PI / 180; A.fromArray(m.c).addScaledVector(B.fromArray(m.n), .02); b.localToWorld(A); ec.position.copy(A); b.getWorldQuaternion(Q); ec.quaternion.copy(Q).multiply(Q2.setFromEuler(E.set(p, s * -a, 0)));
      ec.coordinateSystem = cam.coordinateSystem; ec._reversedDepth = cam.reversedDepth; ec.fov = f; ec.aspect = m.w / m.h; ec.far = far; ec.updateProjectionMatrix(); ec.updateMatrixWorld(); ec.fov = 0; /* boneco não troca de malha por causa do espelho */ FRx.setFromProjectionMatrix(PMx.multiplyMatrices(ec.projectionMatrix, ec.matrixWorldInverse), ec.coordinateSystem, ec.reversedDepth);
      W.upTerrain(ec.position, FRx); this.h.semCabeca(0); this.esp.forEach(x => x.o.visible = false); R.shadowMap.autoUpdate = false; R.setRenderTarget(e.rt); R.render(sc, ec); this.calls = R.info.render.calls;
      this.esp.forEach(x => x.o.visible = true); this.h.semCabeca(1);
    }
    R.setRenderTarget(rq); R.shadowMap.autoUpdate = sa; W.upTerrain(cam.position, fr);
  }
}
// O veículo de quem joga é pintado antes do mundo: o que ele tapa (de dentro, meia tela) nem chega a ser calculado. A imagem é a mesma, só muda a ordem.
let frente = null, pintadas = [];
export function primeiro(v) {
  if (frente === v) return; for (const o of pintadas) o.renderOrder = 0; pintadas = []; frente = v;
  v?.m.g.traverse(o => { if (o.isMesh && !o.renderOrder && ![].concat(o.material).some(m => m.transparent)) { o.renderOrder = -.5; pintadas.push(o); } });
}
// um painel de mentira, com um mostrador, uma luz, um espelho e o terço, para o ensaio da tela de carregar montar os programas de dentro do carro; sem ele a imagem para na primeira vez que se passa para a câmera de dentro
export function painelDeEnsaio(q) {
  const c = new Cabine(q), n = [0, 0, 1], m = [0, 0, 0]; c.g = new THREE.Group(); c.pont = []; c.luz = {}; c.esp = [];
  c.painel({ mostradores: [{ t: 'vel', max: 180, passo: 20, estilo: 'gol', a: [-2, 2], r: .02, c: m, n }, { t: 'luz', q: 'oleo', c: m, n }], espelhos: [{ c: m, n, w: .1, h: .04, olha: [0, 0, 20] }], pendura: m }); return c.g;
}
const cantos = m => { const r = Math.min(m.w, m.h) * .35, o = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 5; i++) { const a = (a0 + i / 5) * PI / 2; o.push([(sx * (m.w - r) + cos(a) * r) / m.w, (sy * (m.h - r) + sin(a) * r) / m.h]); } return o; };
