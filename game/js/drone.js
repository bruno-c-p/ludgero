// Drone de quem joga: o boneco tira, ergue, solta e comanda. A pé, Z solta e chama de volta; o voo, a volta para a mão, o HUD e o drone dos amigos ficam aqui.
// est: 0 guardado, 1 na mão subindo, 2 voando com a câmera nele, 3 voltando sozinho (quem joga já anda), 4 de volta na mão.
import { THREE, Geo, hex, std, clamp, lerp, damp, wrapA, sstep } from './core.js'; import { H, surf, riverY, rayBlocked } from './world.js'; import { vista, prepara } from './corpo.js'; import { G } from './veh.js'; import { fx } from './fx.js'; import { sfx, zumbido } from './audio.js'; import { ui } from './ui.js';
export const RAIO = 300, TETO = 100; // até onde vai: longe de quem comanda (o trânsito só existe em volta dele) e acima do chão
const V = new THREE.Vector3(), { sin, cos, hypot, abs, max, min, PI } = Math, r2 = v => Math.round(v * 100) / 100, MEIO = .34; // MEIO: folga até a parede
const SOBE = 1.55; // segundos do bolso até largar da mão

// ---------- o aparelho ----------
let M = null; const MOTOR = [[.135, .012, .115], [-.135, .012, .115], [.135, .002, -.115], [-.135, .002, -.115]];
// casco: seções [z, meia largura, meia altura, altura do centro], arredondadas, com a normal média das faces
function casco(g, S, n, cor) {
  const P = S.map(([z, a, b, y]) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI * 2, c = cos(t), s = sin(t), e = v => Math.sign(v) * abs(v) ** .62; return [a * e(c), y + b * e(s), z]; })), N = P.map(l => l.map(() => [0, 0, 0]));
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const [J, I] of [[j, i], [j, i + 1], [j + 1, i], [j + 1, i + 1]]) for (let k = 0; k < 3; k++) N[J][I][k] += q[k]; }
  for (const l of N) for (let k = 0; k < 3; k++) l[0][k] = l[n][k] = l[0][k] + l[n][k]; const o = g.p.length / 3; P.forEach((l, j) => l.forEach((p, i) => { const q = N[j][i], L = hypot(...q) || 1; g.col = cor(p, i / n); g.v(...p, q[0] / L, q[1] / L, q[2] / L); }));
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + n + 1; g.i.push(a, a + 1, b, a + 1, b + 1, b); }
  for (const [j, z] of [[0, -1], [S.length - 1, 1]]) { g.col = cor(P[j][0], .1); const c = g.v(0, S[j][3], S[j][0], 0, 0, z), k = P[j].map(p => g.v(...p, 0, 0, z)); for (let i = 0; i < n; i++) z > 0 ? g.i.push(c, k[i], k[i + 1]) : g.i.push(c, k[i + 1], k[i]); }
}
function molde() {
  const cinza = hex(0xb9bdc0), escuro = hex(0x2b2e32), preto = hex(0x0b0c0e), g = new Geo();
  casco(g, [[-.118, .020, .011, .004], [-.108, .035, .021, .004], [-.07, .045, .029, .003], [0, .048, .032, .002], [.06, .044, .030, 0], [.098, .036, .024, -.002], [.116, .023, .014, -.004]], 28, (p, t) => p[1] < -.012 ? escuro : cinza);
  casco(g, [[-.112, .024, .004, .031], [-.10, .031, .007, .032], [-.02, .033, .008, .033], [.008, .026, .004, .032]], 20, () => escuro); // bateria
  g.col = [.5, .9, .6]; for (let i = 0; i < 4; i++) g.box(-.0105 + i * .007, .0405, -.045, .0035, .0012, .0035); g.col = preto; g.cyl([0, .0395, -.075], [0, .0415, -.075], .0065, .0065, 16);
  for (const [x, y, z] of MOTOR) {
    const s = Math.sign(x), f = Math.sign(z); g.col = cinza; g.cyl([s * .030, y - .006, f * .068], [s * .092, y - .002, f * .102], .0125, .0092, 12); g.cyl([s * .092, y - .002, f * .102], [x, y, z], .0092, .0088, 12); g.col = escuro; g.sph(s * .036, y - .004, f * .072, .015, .013, .015, 12, 8);
    g.cyl([x, y - .010, z], [x, y + .008, z], .0125, .0125, 18); g.col = preto; g.cyl([x, y + .008, z], [x, y + .019, z], .0135, .0125, 18); g.col = hex(0x8d9296); g.cyl([x, y + .019, z], [x, y + .024, z], .0042, .0036, 10);
    g.col = escuro; g.cyl([x, y - .010, z], [x * 1.01, -.056, z * 1.01], .0068, .0040, 10); g.sph(x * 1.01, -.056, z * 1.01, .0052, .0040, .0052, 8, 6); }
  g.col = preto; for (const s of [-1, 1]) { g.sph(s * .021, .004, .1125, .0072, .0072, .0055, 12, 8); g.sph(s * .016, -.0285, .02, .0065, .003, .0065, 10, 6); g.sph(s * .012, .004, -.1175, .006, .006, .004, 10, 6); }
  g.col = escuro; g.box(0, -.016, .117, .030, .007, .016); g.box(.0195, -.026, .124, .004, .022, .012); g.col = hex(0x3a3d42); g.sph(0, -.030, .126, .0165, .0155, .0165, 18, 12); g.col = preto; g.cyl([0, -.030, .134], [0, -.030, .1465], .0112, .0105, 20); g.col = [.05, .07, .16]; g.sph(0, -.030, .1462, .0078, .0078, .0030, 14, 8);
  const pa = new Geo(); pa.col = preto; for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const a = .008 + i * .0125, b = a + .0126, w = q => .0075 + .0065 * sin(PI * clamp((q - .004) / .092)), t = q => .32 - q * 2.4, P = (q, k) => [s * q, k * w(q) * sin(t(q)) * s, k * w(q)], A = P(a, 1), B = P(b, 1), C = P(b, -1), D = P(a, -1); s > 0 ? (pa.quad(A, B, C, D), pa.quad(D, C, B, A)) : (pa.quad(B, A, D, C), pa.quad(C, D, A, B)); }
  const disco = new Geo(); disco.col = [1, 1, 1]; for (const [x, y, z] of MOTOR) for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, b = (i + 1) / 28 * PI * 2, R = .083; disco.tri([x, y + .023, z], [x + sin(a) * R, y + .023, z + cos(a) * R], [x + sin(b) * R, y + .023, z + cos(b) * R]); }
  const luz = new Geo(); MOTOR.forEach(([x, y, z], i) => { luz.col = z > 0 ? [1, 1, 1] : i === 2 ? [1, .06, .03] : [.05, 1, .15]; luz.sph(x, y - .013, z + (z > 0 ? .011 : -.011), .0052, .0042, .0042, 8, 6); });
  // controle: corpo, tela, alavancas e antenas
  const c = new Geo(); casco(c, [[-.045, .064, .007, 0], [-.036, .078, .012, 0], [0, .083, .013, 0], [.036, .078, .012, 0], [.045, .064, .007, 0]], 24, () => escuro); c.col = preto; c.box(0, .0135, .004, .098, .004, .064); c.col = [.10, .26, .36]; c.box(0, .0158, .004, .090, .001, .056); for (const s of [-1, 1]) { c.col = preto; c.cyl([s * .066, .010, 0], [s * .066, .024, 0], .0035, .0055, 10); c.col = escuro; c.cyl([s * .045, .004, .042], [s * .053, .012, .098], .0055, .0045, 10); }
  const mat = std({ vertexColors: true, roughness: .42, metalness: .05, side: THREE.DoubleSide }, { key: 'drone' });
  M = { g: g.build(), pa: pa.build(), disco: disco.build(), luz: luz.build(), ctl: c.build(), mat, vento: std({ color: 0x3a3c40, roughness: .9, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide }, { key: 'dronepas' }) };
}
export class Aparelho {
  constructor(sc) {
    if (!M) molde(); const g = this.g = new THREE.Group(), malha = (a, m, s) => { const o = new THREE.Mesh(a, m); o.castShadow = !!s; o.receiveShadow = !!s; return o; }; g.rotation.order = 'YXZ'; g.visible = false; g.add(malha(M.g, M.mat, 1)); this.pas = MOTOR.map(([x, y, z]) => { const p = malha(M.pa, M.mat, 0); p.position.set(x, y + .022, z); g.add(p); return p; });
    this.disco = malha(M.disco, M.vento, 0); this.disco.renderOrder = 6; this.luz = malha(M.luz, new THREE.MeshBasicMaterial({ vertexColors: true }), 0); g.add(this.disco, this.luz); this.ctl = malha(M.ctl, M.mat, 1); this.ctl.visible = false; sc.add(g); sc.add(this.ctl); this.sc = sc; this.f = 0; this.t = Math.random() * 9;
  }
  poe(x, y, z, yaw, pit, rol, giro, k, dt) { // giro 0..1: rotação das hélices; k: tamanho, para sair do bolso e voltar
    const g = this.g; g.visible = k > .01; g.position.set(x, y, z); g.rotation.set(pit, yaw, rol); g.scale.setScalar(1.18 * max(.01, k)); this.f += dt * (6 + giro * 62); this.pas.forEach((p, i) => { p.rotation.y = (i % 3 ? -1 : 1) * this.f + i; }); this.disco.visible = giro > .35; this.t += dt; this.luz.material.color.setScalar(this.t % 1.1 < .14 || this.t % 1.1 > .26 && this.t % 1.1 < .36 ? 9 : 1.6);
  }
  controle(h, on) { const c = this.ctl; if (!on) { c.visible = false; return; } const g = h.g; c.visible = g.visible; V.set(0, 1.115, .375).applyEuler(g.rotation).add(g.position); c.position.copy(V); c.rotation.order = 'YXZ'; c.rotation.set(-.62, g.rotation.y, 0); }
  some() { this.g.visible = this.ctl.visible = false; }
  tira() { this.some(); this.sc.remove(this.g, this.ctl); this.luz.material.dispose(); }
}

// ---------- os braços ----------
// Mãos em metros no espaço da pessoa (x esquerda, y cima, z frente), entregues a Human.papel; a mão parte de onde está e volta para o lado do corpo
const POSE = { tira: { mR: [-.12, 1.08, .36], mL: [.17, 1.02, .28], cab: .34 }, ergue: { mR: [-.25, 1.93, .33], mL: [.17, 1.08, .28], cab: -.26, fecha: .1 }, controla: { mR: [-.093, 1.10, .315], mL: [.093, 1.10, .315], cab: .30 }, pega: { mR: [-.26, 1.90, .35], cab: -.2, fecha: .1 }, guarda: { mR: [-.14, 1.06, .34], cab: .2 } };
class Bracos {
  constructor() { this.ik = null; }
  passo(dt, h, nome) {
    const A = nome && POSE[nome]; if (!A && !this.ik) return null; const k = this.ik ||= { fecha: .45, fora: .55, cab: 0 }; k.cab = damp(k.cab, A?.cab || 0, 7, dt); k.fecha = damp(k.fecha, A?.fecha ?? .45, 7, dt); let n = 0;
    for (const [m, s] of [['mR', -1], ['mL', 1]]) { const a = A?.[m] || [s * .25, .86, .06]; if (!k[m]) { if (!A?.[m]) continue; mao(h, s < 0 ? 'handR' : 'handL', V); h.g.worldToLocal(V).multiplyScalar(h.g.scale.x); k[m] = V.toArray(); } const q = k[m]; let d = 0; for (let i = 0; i < 3; i++) { q[i] = damp(q[i], a[i], A?.[m] ? 7.5 : 9, dt); d += abs(q[i] - a[i]); } if (!A?.[m] && d < .05) k[m] = null; else n++; }
    if (!A && !n && abs(k.cab) < .02) this.ik = null; return this.ik;
  }
}
const mao = (h, n, v) => h.bone(n).getWorldPosition(v), W = new THREE.Vector3(), DEDOS = ['R Finger01', 'R Finger11', 'R Finger21', 'R Finger31'];
// onde fica o drone preso: a barriga dele (BARRIGA abaixo do centro) apoiada nos dedos, em qualquer altura de pessoa e ângulo do braço
const BARRIGA = .034, naMao = h => { let y = -1e9; V.set(0, 0, 0); for (const o of h.dedos ||= DEDOS.map(n => h.bones.find(b => b.name === n))) { o.getWorldPosition(W); y = max(y, W.y); V.addScaledVector(W, 1 / DEDOS.length); } V.y = y + BARRIGA; return V; };

// ---------- voo ----------
// quanto do passo está livre, contando a folga. Onde a malha ainda não está separada em células, valem as paredes simples
function livre(p, dx, dy, dz) { const L = hypot(dx, dy, dz); if (L < 1e-5) return 1; const k = (L + MEIO) / L, a = p.x + dx * k, b = p.y + dy * k, c = p.z + dz * k, f = G.pronto(p.x, p.z) && G.pronto(a, c) ? vista(p.x, p.y, p.z, a, b, c) : rayBlocked(p.x, p.y, p.z, a, b, c); return f >= 1 ? 1 : clamp((f * (L + MEIO) - MEIO) / L); }
const piso = (x, z) => surf(x, z) === 6 ? max(H(x, z), riverY(x, z)) + .7 : H(x, z) + MEIO;
// anda dt escorregando nas paredes. Devolve a velocidade perdida na batida
function move(p, dt) {
  prepara(p.x, p.z); const V0 = hypot(p.vx, p.vz) || 1; for (const q of [.5, 1]) p.y = max(p.y, piso(p.x + p.vx / V0 * q * (MEIO + V0 * dt), p.z + p.vz / V0 * q * (MEIO + V0 * dt))); let bateu = 0; const dx = p.vx * dt, dy = p.vy * dt, dz = p.vz * dt;
  if (livre(p, dx, dy, dz) >= 1) { p.x += dx; p.y += dy; p.z += dz; } else for (const [e, d] of [['x', dx], ['z', dz], ['y', dy]]) { const f = livre(p, e === 'x' ? d : 0, e === 'y' ? d : 0, e === 'z' ? d : 0); p[e] += d * f; if (f < 1) { const v = p['v' + e]; bateu = max(bateu, abs(v)); p['v' + e] = v * (abs(v) > 2 ? -.22 : 0); } }
  if (G.veg && surf(p.x, p.z) === 0) for (const t of G.veg.treesNear(p.x, p.z, 1.5)) { const X = p.x - t[0], Z = p.z - t[2], D = hypot(X, Z) || .01, R = .2 * t[4] + MEIO; if (D < R && p.y < t[1] + 6) { const n = (p.vx * X + p.vz * Z) / D; p.x = t[0] + X / D * R; p.z = t[2] + Z / D * R; if (n < 0) { bateu = max(bateu, -n); p.vx -= X / D * n * 1.2; p.vz -= Z / D * n * 1.2; } } }
  for (const v of G.cars) { const X = p.x - v.x, Z = p.z - v.z; if (v.gone || abs(X) > 9 || abs(Z) > 9) continue; const s = sin(v.yaw), c = cos(v.yaw), t = v.y + v.m.h + MEIO; if (p.y < t && p.y > v.y && abs(X * c - Z * s) < v.hx + .3 && abs(X * s + Z * c) < v.hz + .3) { p.y = min(t, p.y + 9 * dt); p.vy = max(p.vy, 1); } } // carro passa por baixo: sobe por cima dele
  const g = piso(p.x, p.z); if (p.y < g) { if (p.vy < -4) bateu = max(bateu, -p.vy); p.y = g; p.vy = max(0, p.vy); } return bateu;
}

const PARADO = { mx: 0, mz: 0, run: 0, walk: 0, jump: 0, down: 0, aim: 0, fire: 0, fp: 0 };
export const drone = {
  est: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pit: 0, rol: 0, giro: 0, k: 0, t: 0, lente: 0, voos: 0, br: new Bracos(),
  get voa() { return this.est === 1 || this.est === 2; }, // quem joga está no comando do drone, não do boneco
  init(sc) {
    this.a = new Aparelho(sc); G.drone = this; document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: './drone.css' })); const e = this.el = document.createElement('div'); e.id = 'dr';
    e.innerHTML = '<div class="mira"><i></i><i></i><i></i><i></i></div><div class="n"><p class="so-tecla"><kbd>Espaço</kbd> sobe <kbd>Q</kbd> desce<br><kbd>Shift</kbd> mais rápido <kbd>C</kbd> câmera<br><kbd>Z</kbd> chama de volta</p><b></b><span></span></div>'; document.getElementById('hud').append(e); this.alt = e.querySelector('b'); this.lin = e.querySelector('span');
  },
  // tecla Z, botão do celular ou direcional do controle
  aperta() {
    const P = G.P; if (this.est === 2) return this.volta(); if (this.est === 3 && !P.car && !P.carona && !P.enter && !P.dead) { if (this.longe() > 6) { this.est = 2; this.t = 9; this.wpn = P.wpn; } return; } if (this.est) return;
    if (P.car || P.carona) return ui.toast('Desce primeiro pra soltar o drone.'); if (P.dead || P.enter || P.caido > 0 || P.lev > 0 || P.st === 'air' || P.st === 'fall') return; if (P.st === 'swim') return ui.toast('Dentro da água não dá pra soltar o drone.'); if (P.em) return ui.toast('Desce do veículo pra soltar o drone.');
    prepara(P.x, P.z); if (vista(P.x, P.y + 1.5, P.z, P.x, P.y + 7, P.z) < 1) return ui.toast('Tem teto em cima. Solta o drone num lugar aberto.'); this.est = 1; this.t = 0; this.giro = this.k = 0; this.wpn = P.wpn; this.hp = P.hp; this.voos++; this.vx = this.vy = this.vz = this.pit = this.rol = 0;
  },
  longe() { const P = G.P; return hypot(this.x - P.pos[0], this.z - P.pos[2]); },
  volta(por) { if (this.est === 1) { this.est = 4; this.t = 0; } else if (this.est === 2) { this.est = 3; this.t = 0; const P = G.P, I = G.I; if (!P.car) { I.yaw = Math.atan2(this.x - P.x, this.z - P.z); I.pitch = clamp(Math.atan2(this.y - P.y - 1.5, this.longe() || 1), -.12, .16); } } G.P.wpn = this.wpn || 0; if (por) ui.toast(por); },
  fim() { if (this.voa) G.P.wpn = this.wpn || 0; this.est = 0; this.k = 0; this.a.some(); },
  // o que o boneco recebe: enquanto o drone voa, ninguém mexe nas pernas dele
  entrada(I) { return this.voa ? { ...PARADO, yaw: G.P.yaw, pitch: 0, cam: I.cam } : I; },
  passo(dt, I) {
    const P = G.P, h = P.h; let pose = null; if (this.est) {
      this.t += dt; const livreMao = !P.car && !P.carona && !P.enter && !P.dead && !(P.caido > 0) && !(P.lev > 0) && P.st !== 'swim';
      if (this.voa) { if (!livreMao) this.volta(); else if (P.hp < this.hp - .5) this.volta('Tão mexendo contigo! O drone tá voltando.'); else P.wpn = 0; this.hp = P.hp; } if (this.est > 1 && this.longe() > RAIO + 150) this.fim(); // viagem pelo mapa
      if (this.est === 1) { pose = this.t < .45 ? 'tira' : 'ergue'; P.yaw += wrapA(I.yaw - P.yaw) * (1 - Math.exp(-dt * 7)); this.k = sstep(.08, .45, this.t); this.giro = clamp((this.t - .7) / .7); this.presa(h); if (this.t >= SOBE) { this.est = 2; this.t = 0; this.vy = 1.5; this.vx = this.vz = 0; } }
      else if (this.est === 2) { pose = 'controla'; this.pilota(dt, I); }
      else if (this.est === 3) { pose = this.retorna(dt, livreMao); }
      else if (this.est === 4) { if (!livreMao) this.fim(); else { pose = this.t < .45 ? 'pega' : 'guarda'; this.giro = max(0, this.giro - dt * 2.4); this.k = min(this.k, 1 - sstep(.75, 1.05, this.t)); this.presa(h); if (this.t > 1.1) this.fim(); } }
    }
    P.ik = this.br.passo(dt, h, pose); if (this.est) this.a.poe(this.x, this.y, this.z, this.yaw, this.pit, this.rol, this.giro, this.est === 2 && this.lente && this.t > .9 ? 0 : this.k, dt); this.a.controle(h, this.est === 2 || this.est === 1 && this.t > .5);
    zumbido(this, this.x, this.y, this.z, this.est ? this.giro * .5 : 0, .8 + this.giro * .16 + this.forca() * .3); this.tela();
  },
  forca() { return clamp(hypot(this.vx, this.vz) / 20 * .6 + max(0, this.vy) / 6 * .5); },
  presa(h) { const p = naMao(h); const k = this.est === 4 ? 1 - Math.exp(-this.t * 14) : 1; this.x = lerp(this.x, p.x, k); this.y = lerp(this.y, p.y, k); this.z = lerp(this.z, p.z, k); this.yaw = h.g.rotation.y; this.pit *= .8; this.rol *= .8; },
  pilota(dt, I) {
    const P = G.P, s = sin(I.yaw), c = cos(I.yaw), L = max(1, hypot(I.mx, I.mz)), v = I.run ? 20 : 11, f = I.mz / L * v, r = I.mx / L * v, k = L > 1 || I.mx || I.mz ? 1.9 : 1.6, sai = this.t < .9; this.vx = damp(this.vx, s * f - c * r, k, dt); this.vz = damp(this.vz, c * f + s * r, k, dt); this.vy = damp(this.vy, sai ? 1.7 : I.jump ? 6 : I.desce ? -5 : 0, 3.2, dt);
    const X = this.x - P.x, Z = this.z - P.z, D = hypot(X, Z) || 1, fora = (this.vx * X + this.vz * Z) / D, lim = max(0, (RAIO - D) * .8); if (fora > lim) { this.vx -= X / D * (fora - lim); this.vz -= Z / D * (fora - lim); } const alto = this.y - H(this.x, this.z), cede = max(0, (TETO - alto) * .9); if (this.vy > cede) this.vy = cede; this.fraco = D > RAIO - 40;
    const b = move(this, dt); if (b > 5 && this.t - (this.tb || -9) > .4) { this.tb = this.t; fx.sparks(this.x, this.y, this.z, 3); sfx.hit(this.x, this.y, this.z, 1); G.shake = .35; } if (this.tb > this.t) this.tb = -9; this.k = 1; this.giro = 1; this.inclina(dt, I.yaw, 5);
  },
  inclina(dt, yaw, k) { this.yaw = wrapA(this.yaw + wrapA(yaw - this.yaw) * (1 - Math.exp(-dt * k))); const s = sin(this.yaw), c = cos(this.yaw), T = this.t + this.voos; this.pit = damp(this.pit, (this.vx * s + this.vz * c) * .021 + sin(T * 1.9) * .012, 5, dt); this.rol = damp(this.rol, (this.vz * s - this.vx * c) * .021 + sin(T * 2.3) * .012, 5, dt); },
  // volta por cima do que tiver no caminho e desce até a mão
  retorna(dt, livreMao) {
    const P = G.P, [px, py, pz] = P.pos, a = P.yaw, tx = px + (livreMao ? sin(a) * .33 - cos(a) * .25 * -1 : 0), tz = pz + (livreMao ? cos(a) * .33 + sin(a) * .25 * -1 : 0), ty = py + 2.08, X = tx - this.x, Z = tz - this.z, D = hypot(X, Z) || .01, v = min(24, D * 1.5 + .5), sobe = this.t < 1.2 && D > 25;
    this.vx = damp(this.vx, X / D * v + (P.vx || 0) * .9, 3.2, dt); this.vz = damp(this.vz, Z / D * v + (P.vz || 0) * .9, 3.2, dt); const alvo = D > 14 ? max(ty + 12, min(this.y, ty + 45)) : ty + max(0, D - .7) * .9; this.vy = damp(this.vy, clamp((alvo - this.y) * 2.2, -9, 9), 5, dt);
    const b = move(this, dt); if (b > .8 && D > 3) this.trava = .7; if ((this.trava = (this.trava || 0) - dt) > 0) this.vy = 7; if (!sobe && this.t > 30) { this.x = tx; this.z = tz; this.y = ty + .4; } this.inclina(dt, D > 2 ? Math.atan2(X, Z) : a, 3); const d = hypot(X, this.y - ty, Z); if (!livreMao) { if (d < 2.6) this.k -= dt * 3; if (this.k <= 0) this.fim(); return null; } this.k = 1;
    if (d < .42) { this.est = 4; this.t = 0; this.vx = this.vy = this.vz = 0; } return d < 4.5 ? 'pega' : null;
  },
  // câmera: devolve o ponto que ela segue e a distância. Na saída, vai do boneco até o drone
  segue(t, dist) { const P = G.P, w = this.t < 1.1 ? sstep(0, 1.1, this.t) : 1; t.set(lerp(P.x, this.x, w), lerp(P.y + 1.5, this.y + .12, w), lerp(P.z, this.z, w)); return lerp(dist * .78, dist * .33, w); },
  // [est, x, y, z, giro, vx, vy, vz], dentro da mensagem que o jogador já manda (rede.js)
  fio() { return this.est ? [this.est, r2(this.x), r2(this.y), r2(this.z), r2(this.yaw), r2(this.vx), r2(this.vy), r2(this.vz)] : 0; },
  tela() {
    const on = this.est === 2; if (on !== this.on) { this.on = on; this.el.classList.toggle('on', on); } if (!on) return; const l = !!this.lente, aj = this.voos < 3 && this.t < 14; if (l !== this.ol) { this.ol = l; this.el.classList.toggle('lente', l); } if (aj !== this.oa) { this.oa = aj; this.el.classList.toggle('ajuda', aj); } if (this.fraco !== this.of) { this.of = this.fraco; this.el.classList.toggle('fraco', this.fraco); }
    const a = Math.round(max(0, this.y - H(this.x, this.z))) + ' m', b = this.fraco ? 'Sinal fraco: não vai mais longe' : `${Math.round(this.longe())} m de ti · ${Math.round(hypot(this.vx, this.vy, this.vz) * 3.6)} km/h`; if (a !== this.ta) this.alt.textContent = this.ta = a; if (b !== this.tl) this.lin.textContent = this.tl = b;
  },
};

// ---------- o drone de um amigo ----------
export class DroneAmigo {
  constructor() { this.a = new Aparelho(G.sc); this.br = new Bracos(); Object.assign(this, { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, pit: 0, rol: 0, t: 0, est: 0, k: 0, giro: 0, voos: 0, d: null }); }
  chega(d) { const e = d ? d[0] : 0; if (e && !this.est && e !== 1) { [, this.x, this.y, this.z, this.yaw] = d; this.k = 1; } if (!e && this.est && this.est !== 5) { this.est = 5; this.t = this.est4 ? this.t : 0; } else if (e && e !== this.est) { this.est = e; this.t = 0; } this.est4 = e === 4; this.d = d || this.d; this.em = performance.now(); }
  // antes do corpo: devolve onde vão as mãos
  passo(dt, h, aPe) {
    if (!this.est) return this.br.passo(dt, h, null); this.t += dt; const e = this.est, d = this.d; let pose = null;
    if (e === 1 && aPe) { pose = this.t < .45 ? 'tira' : 'ergue'; this.k = sstep(.08, .45, this.t); this.giro = clamp((this.t - .7) / .7); drone.presa.call(this, h); }
    else if (e === 4 && aPe) { pose = this.t < .45 ? 'pega' : 'guarda'; this.giro = max(0, this.giro - dt * 2.4); this.k = min(this.k, 1 - sstep(.75, 1.05, this.t)); drone.presa.call(this, h); }
    else if (e === 5) { this.k -= dt * 4; if (this.k <= 0) { this.est = 0; this.k = 0; } }
    else { // sem mensagem nova, segue pela última velocidade por pouco tempo
      const T = min((performance.now() - this.em) / 1000, 1.2), X = d[1] + d[5] * T, Y = d[2] + d[6] * T, Z = d[3] + d[7] * T, longe = hypot(X - this.x, Y - this.y, Z - this.z) > 40, k = longe ? 1 : 1 - Math.exp(-dt * 6); this.x += (X - this.x) * k; this.y += (Y - this.y) * k; this.z += (Z - this.z) * k; this.vx = d[5]; this.vy = d[6]; this.vz = d[7]; drone.inclina.call(this, dt, d[4], 6); this.k = this.giro = 1; if (aPe) pose = e === 2 ? 'controla' : hypot(this.x - h.g.position.x, this.y - h.g.position.y - 2, this.z - h.g.position.z) < 4.5 ? 'pega' : null;
    }
    this.a.poe(this.x, this.y, this.z, this.yaw, this.pit, this.rol, this.giro, this.k, dt); this.a.controle(h, aPe && (e === 2 || e === 1 && this.t > .5)); zumbido(this, this.x, this.y, this.z, this.est ? this.giro * this.k * .5 : 0, .8 + this.giro * .16 + drone.forca.call(this) * .3); if (!this.est) this.a.some(); return this.br.passo(dt, h, pose);
  }
  agarra(h) { if (this.est !== 1 && this.est !== 4) return; drone.presa.call(this, h); this.a.g.position.set(this.x, this.y, this.z); } // depois do corpo: a mão andou neste quadro
  tira() { zumbido(this, this.x, this.y, this.z, 0, 1); this.a.tira(); }
}
