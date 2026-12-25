// Peso do corpo: corrida disparada, pulo, pés presos no chão, passo de ajuste, inclinação na arrancada, na freada e na curva.
// Trabalha em cima da pose pronta de chars.js. O que precisa saber do movimento (aceleração, giro, queda) sai da posição do próprio boneco, então vale igual para jogador, pedestre e amigo da rede.
import { clamp, lerp, sstep, wrapA } from './core.js';
const { sin, cos, sqrt, hypot, exp, PI, atan2, acos, abs, min, max } = Math, PI2 = PI * 2;
let chao = null; export const poeChao = f => { chao = f; }; // altura do chão em (x, z) perto de y

// ---------- quatérnios soltos ----------
export const mul = (o, a, b) => { const x = a[0], y = a[1], z = a[2], w = a[3], X = b[0], Y = b[1], Z = b[2], W = b[3]; o[0] = w * X + x * W + y * Z - z * Y; o[1] = w * Y - x * Z + y * W + z * X; o[2] = w * Z + x * Y - y * X + z * W; o[3] = w * W - x * X - y * Y - z * Z; return o; };
export const inv = (o, a) => { o[0] = -a[0]; o[1] = -a[1]; o[2] = -a[2]; o[3] = a[3]; return o; };
export const rot = (o, q, x, y, z) => { const a = q[0], b = q[1], c = q[2], w = q[3], u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), t = 2 * (a * y - b * x); o[0] = x + w * u + b * t - c * v; o[1] = y + w * v + c * u - a * t; o[2] = z + w * t + a * v - b * u; return o; };
export const eixo = (o, x, y, z, a) => { const s = sin(a / 2); o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = cos(a / 2); return o; };
const entre = (o, ax, ay, az, bx, by, bz) => { const l = 1 / sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)), x = (ay * bz - az * by) * l, y = (az * bx - ax * bz) * l, z = (ax * by - ay * bx) * l, w = 1 + (ax * bx + ay * by + az * bz) * l, n = 1 / sqrt(x * x + y * y + z * z + w * w); o[0] = x * n; o[1] = y * n; o[2] = z * n; o[3] = w * n; return o; };
const pega = (o, q, i) => { i *= 4; o[0] = q[i]; o[1] = q[i + 1]; o[2] = q[i + 2]; o[3] = q[i + 3]; return o; }, larga = (q, i, a) => { i *= 4; q[i] = a[0]; q[i + 1] = a[1]; q[i + 2] = a[2]; q[i + 3] = a[3]; };
const v4 = () => new Float32Array(4), t0 = v4(), t1 = v4(), t2 = v4(), t3 = v4(), qm = v4(), qr = v4();

// ---------- corrida disparada ----------
// Ciclo de um pé, em fração da volta (0 = pé mais à frente). No apoio a ponta do pé anda para trás na velocidade do corpo, exata; no ar o tornozelo segue as marcas.
const APOIO = .09, DUTY = .245, FR = .37, TR = -.45; // toca o chão, quanto dura, onde a ponta pisa e onde larga (m do quadril)
export const DISPARA = { v: 7.2, dur: (FR - TR) / DUTY / 7.2, n: 32 };
//          fase, z,    y,   ponta do pé para baixo (rad)
const VOO = [[.43, -.60, .37, 1.35], [.52, -.43, .53, 1.35], [.62, -.17, .53, 1.0], [.72, .10, .43, .60], [.83, .37, .30, .15], [.93, .49, .21, -.12], [1.02, .44, .145, -.10]];
const herm = (a, b, ma, mb, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b + (u3 - u2) * mb; };
const pitchApoio = u => lerp(-.06, .10, sstep(0, .25, u)) + 1.0 * sstep(.38, 1.05, u); // calcanhar sobe rolando na ponta
function apoio(L, u, o) { const f = pitchApoio(u), bz = lerp(FR, TR, u), hb = L.hb, dh = L.h - hb; o[0] = bz + dh * sin(f) - L.t * cos(f); o[1] = hb + dh * cos(f) + L.t * sin(f); o[2] = f; return o; }
function peDispara(L, p, o) { // [z, y, giro] do tornozelo
  p = ((p - APOIO) % 1 + 1) % 1 + APOIO; if (p <= APOIO + DUTY) return apoio(L, (p - APOIO) / DUTY, o);
  const a = apoio(L, 1, [0, 0, 0]).slice(), a_ = apoio(L, .97, [0, 0, 0]).slice(), b = apoio(L, 0, [0, 0, 0]).slice(), b_ = apoio(L, .03, [0, 0, 0]).slice(), K = [[APOIO + DUTY, ...a], ...VOO, [1 + APOIO, ...b]]; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], h = B[0] - A[0], u = (p - A[0]) / h; for (let k = 1; k < 4; k++) { const m = j => j === 0 ? (a[k - 1] - a_[k - 1]) / (.03 * DUTY) : j === K.length - 1 ? (b_[k - 1] - b[k - 1]) / (.03 * DUTY) : (K[j + 1][k] - K[j - 1][k]) / (K[j + 1][0] - K[j - 1][0]); o[k - 1] = herm(A[k], B[k], m(i) * h, m(i + 1) * h, u); } return o;
}
// parâmetros de pose() em chars.js para a fase ph; ik resolve quadril e joelho
export function poseDispara(a, ph, L, ik) {
  const o = [0, 0, 0], meio = APOIO + DUTY / 2, c = cos(PI2 * ph), quica = cos(2 * PI2 * (ph - meio)); a.fill(0); a[35] = 1;
  a[0] = -.050 - .028 * quica; a[1] = .13; a[3] = -.13 * c; a[4] = .17 + .02 * quica; a[5] = .34 * c; a[2] = .045 * sin(PI2 * (ph - meio) + PI / 2); a[6] = -a[2]; a[7] = -.24 - .02 * quica; a[8] = -.19 * c;
  const H = L.h + L.a + L.b + a[0]; for (const [i, f, ps] of [[17, 27, ph], [21, 28, ph + .5]]) { peDispara(L, ps, o); ik(a, i, o[0], o[1] - H, o[2], L); const u = ((ps - APOIO) % 1 + 1) % 1; a[f] = u < DUTY * 1.15 ? -max(0, o[2]) * .85 * (1 - sstep(DUTY, DUTY * 1.15, u)) : 0; a[i + 1] = .025; }
  // braços: cotovelo dobrado, mão da altura do quadril até o queixo, contra a perna do mesmo lado
  for (const [x, z, y, e, s] of [[9, 10, 11, 12, 1], [13, 14, 15, 16, -1]]) { const f = -s * cos(PI2 * (ph - .03)); a[x] = -.02 - .92 * f + .10 * f * f; a[z] = .13 - .05 * f; a[y] = -.30 * max(0, f) - .05; a[e] = 1.62 + .34 * f + .10 * sin(PI2 * ph) * s; }
  a[29] = a[30] = .75; a[25] = a[26] = .03; return a;
}

// ---------- pulo ----------
// vy: velocidade vertical; co: 0 parado, 1 correndo; m: perna da frente (0 esquerda, 1 direita)
export function poseAr(a, vy, co, m, T) {
  const sobe = sstep(-1.5, 4.2, vy), cai = sstep(-.5, -5, vy), alto = 1 - max(sobe * .6, cai), F = m ? 21 : 17, B = m ? 17 : 21, bf = m ? 9 : 13, bb = m ? 13 : 9; a.fill(0);
  a[F] = lerp(-.55, -1.22, co) * (1 - cai * .55) - alto * .2; a[F + 2] = lerp(.95, 1.35, co) * (1 - cai * .72) + alto * .25; a[F + 3] = lerp(.35, -.12, cai);
  a[B] = lerp(lerp(-.32, -.5, alto), lerp(.62, .28, alto + cai * .6), co); a[B + 2] = lerp(.75, .95, co) * lerp(.35, 1, 1 - sobe) * (1 - cai * .55); a[B + 3] = lerp(.75, .05, cai);
  a[F + 1] = a[B + 1] = .07; a[1] = lerp(.05, .14, co) + cai * .06; a[4] = lerp(.04, .16, alto) + cai * .08; a[7] = -.05 - a[1] - a[4] * .5 + cai * .22;
  // braços sobem com o impulso e abrem na descida
  a[bf] = lerp(-.9, -1.15, co) * (1 - cai * .45) - sobe * .25; a[bb] = lerp(-.8, .55, co) * (1 - cai * .5); a[bf + 1] = .25 + cai * .55; a[bb + 1] = .28 + cai * .6; a[bf + 3] = lerp(.8, 1.25, co) * (1 - cai * .35); a[bb + 3] = lerp(.8, 1.1, co) * (1 - cai * .35); a[5] = (m ? -1 : 1) * .16 * co; a[29] = a[30] = lerp(.35, -.05, cai); a[25] = a[26] = .05 + cai * .08;
  if (vy < -7) { const k = sstep(-7, -11, vy); a[bf] -= k * (.5 + sin(T * 9) * .2); a[bb] -= k * (.5 + sin(T * 8.1) * .2); a[F] += sin(T * 7) * .15 * k; a[B] -= sin(T * 7.7) * .15 * k; }
  return a;
}

// ---------- como o jogador anda ----------
// O corpo vira primeiro e a velocidade segue para onde ele aponta: curva em vez de escorregar de lado. Arranca, embala e freia com peso.
export function guia(P, dx, dz, sp, chao, dt) {
  const v = hypot(P.vx, P.vz); if (!chao) { P.vs = v; const k = 1 - exp(-dt * 1.6); P.vx += (dx * sp - P.vx) * k; P.vz += (dz * sp - P.vz) * k; if (sp > .1) P.yaw += wrapA(atan2(dx, dz) - P.yaw) * (1 - exp(-dt * 3)); return; }
  let alvo = 0; if (sp > .1) { const d = wrapA(atan2(dx, dz) - P.yaw), g = lerp(14, 7, clamp(v / 7.4)); P.yaw = wrapA(P.yaw + clamp(d * 13, -g, g) * dt); alvo = sp * clamp((cos(d) + .3) / 1.25, .12, 1); }
  let s = min(P.vs ?? v, v + 1.6); const a = s < alvo ? (s < 3 ? 17 : 7.5) : 19; s += clamp(alvo - s, -a * dt, a * dt); P.vs = s; const k = 1 - exp(-dt * 17); P.vx += (sin(P.yaw) * s - P.vx) * k; P.vz += (cos(P.yaw) * s - P.vz) * k;
}

// ---------- movimento do corpo no mundo ----------
export class Peso {
  constructor(h) { this.h = h; this.x = NaN; this.vx = this.vy = this.vz = 0; this.ax = this.az = 0; this.lx = this.lz = this.ux = this.uz = 0; this.dy = this.dv = 0; this.de = 0; this.giro = 0; this.ya = 0; this.baixa = 0; this.qf = null; this.pe = [0, 1].map(() => ({ on: 0, x: 0, z: 0, ya: 0, ox: 0, oz: 0, oa: 0, gh: 0, t: 0, sx: 0, sz: 0, sa: 0, lx: 0, lz: 0 })); this.longe = 1; }
  // mede velocidade, aceleração e giro pela posição de fato
  mede(dt) {
    const p = this.h.g.position, y = this.h.g.rotation.y, dx = p.x - this.x, dy = p.y - this.py, dz = p.z - this.z; this.pulou = !(dx * dx + dz * dz < 4 && abs(dy) < 3) || dt > .2; this.x = p.x; this.py = p.y; this.z = p.z; const da = wrapA(y - this.ya); this.ya = y; if (dt < .002) return;
    if (this.pulou) { this.vx = this.vy = this.vz = this.ax = this.az = this.giro = this.de = 0; this.solta(); return; }
    const k = 1 - exp(-dt * 16), k2 = 1 - exp(-dt * 11), vx = dx / dt, vz = dz / dt, ox = this.vx, oz = this.vz; this.vx += (vx - ox) * k; this.vz += (vz - oz) * k; this.vy = dy / dt; this.ax += ((this.vx - ox) / dt - this.ax) * k2; this.az += ((this.vz - oz) / dt - this.az) * k2; this.giro += (clamp(da / dt, -9, 9) - this.giro) * k2; this.v = hypot(this.vx, this.vz);
    // degrau: o corpo sobe macio, a malha não dá tranco
    this.degrau = dy;
  }
  solta() { for (const f of this.pe) { f.on = 0; f.t = 0; f.ox = f.oz = f.oa = 0; f.gh = 0; } this.lx = this.lz = this.ux = this.uz = 0; this.baixa = 0; }
  // o chão andou com a pessoa em cima (caçamba): o que está guardado em metros do mundo vai junto, senão o corpo inclina e os pés ficam para trás
  vai(x, y, z, da) { const s = sin(da), c = cos(da); for (const f of this.pe) { let X = f.x - this.x, Z = f.z - this.z; f.x = x + X * c + Z * s; f.z = z + Z * c - X * s; X = f.sx - this.x; Z = f.sz - this.z; f.sx = x + X * c + Z * s; f.sz = z + Z * c - X * s; f.ya += da; } this.x = x; this.py = y; this.z = z; this.ya += da; }
  cai(vy) { this.dv -= clamp(-vy, 0, 13) * .62; } // aterrissou: os joelhos seguram
  // q, r: pose já misturada (altera no lugar). modo: 2 andando, 1 parado, 0 sem chão
  aplica(q, r, dt, modo, o) {
    const h = this.h, A = h.A, s = h.g.scale.x, I = o.I, T = A.T, sy = sin(this.ya), cy = cos(this.ya), P = this.pe; if (dt > .1) dt = .1;
    if (!modo) { // no ar: o que sobrou de agachar e inclinar some aos poucos, sem tranco na saída do chão
      const lx = this.lx, lz = this.lz, k = exp(-dt * 12); if (o.ar && this.antes) this.resto = this.dy + (this.de < 0 ? min(this.de, this.baixa) : this.de + this.baixa) - (this.alc || 0); this.antes = 0; this.solta(); this.dy = this.dv = this.de = this.alc = this.degrau = 0; if (!o.ar) { this.resto = 0; return; } this.resto *= k; this.lx = lx * k; this.lz = lz * k; this.tomba(q, r, I); r[1] += this.resto / s; return;
    } this.antes = 1;
    // mola da descida e degrau
    { let n = max(1, Math.ceil(dt / .012)), e = dt / n; for (let i = 0; i < n; i++) { this.dv += (-190 * this.dy - 21 * this.dv) * e; this.dy += this.dv * e; } this.dy = clamp(this.dy, -.30, .06); } if (modo && !o.ar && abs(this.degrau) < .45) this.de = clamp(this.de - (this.degrau || 0), -.22, .22); this.degrau = 0; this.de *= exp(-dt * 13);
    // aceleração vira inclinação, com uma mola para o tronco chegar um pouco depois
    const af = this.ax * sy + this.az * cy, al = this.ax * cy - this.az * sy, ca = clamp(this.v * this.giro, -16, 16), alvoF = clamp(af * .030, -.24, .22), alvoL = clamp((modo === 2 ? ca : al * .5) * .026, -.30, .30); { const w = 11; this.ux += ((alvoF - this.lx) * w * w - 1.75 * w * this.ux) * dt; this.lx += this.ux * dt; this.uz += ((alvoL - this.lz) * w * w - 1.75 * w * this.uz) * dt; this.lz += this.uz * dt; } this.lx = clamp(this.lx, -.32, .3); this.lz = clamp(this.lz, -.36, .36);
    // onde a pose põe cada pé, no espaço do corpo
    const F = PES; for (let l = 0; l < 2; l++) lePe(A, q, r, o.pe[l], F[l]);
    if (o.ginga) o.ginga.aplica(q, r, I, o.pai);
    // inclina o corpo todo a partir do chão
    this.tomba(q, r, I);
    r[1] += this.dy / s;
    // chão embaixo de cada pé e trava no mundo
    const tr = modo === 1 ? 1 : 0; let desce = 0; const c = o.contato;
    for (let l = 0; l < 2; l++) {
      const f = P[l], p = F[l], wx = this.x + s * (p.bx * cy + p.bz * sy), wz = this.z + s * (p.bz * cy - p.bx * sy); let ax = wx + f.ox, az = wz + f.oz, sobe = 0;
      if (tr) { // parado: o pé fica onde está; se a pose pede outro lugar, dá um passo
        if (this.v > 1 && (this.leva = (this.leva || 0) + dt) > .8) { f.on = 0; f.ox = f.oz = f.oa = 0; f.t = 0; ax = wx; az = wz; }
        else if (f.t > 0) { f.t = min(1, f.t + dt / f.d); const u = f.t, e = u * u * (3 - 2 * u); ax = lerp(f.sx, wx, e); az = lerp(f.sz, wz, e); f.ox = ax - wx; f.oz = az - wz; f.oa = f.sa * (1 - e); sobe = sin(PI * u) * f.h; if (u >= 1) { f.t = 0; f.x = wx; f.z = wz; f.ya = this.ya; f.ox = f.oz = f.oa = 0; f.on = 1; } }
        else { if (!f.on) { f.on = 1; f.x = ax; f.z = az; f.ya = this.ya + f.oa; f.novo = 1; } f.ox = f.x - wx; f.oz = f.z - wz; f.oa = wrapA(f.ya - this.ya); const d = hypot(f.ox, f.oz), g = P[1 - l], alto = f.novo && p.by > .10 && o.novo < .3, falta = alto ? 9 : max(d / .075, abs(f.oa) / .42); f.falta = falta; if (falta > 1 && !g.t && !(g.falta > falta && g.on) || d > .55 && !g.t) { f.t = 1e-3; f.sx = f.x; f.sz = f.z; f.sa = f.oa; f.d = clamp(.20 + d * .22, .2, .34); f.h = clamp(.025 + d * .16, .03, .11); f.on = 0; } f.novo = 0; ax = f.x; az = f.z; }
      } else { // andando: a ponta do pé trava no apoio e a sobra some no ar
        this.leva = 0; f.t = 0; f.falta = 0; const d0 = f.on ? hypot(f.x - wx, f.z - wz) : 0; // o pé de apoio só larga quando a perna já ficou para trás
        if (c[l] > .5 && d0 < .3 || f.on && p.by < .065 && d0 < .24) { if (!f.on) { f.on = 1; f.x = ax; f.z = az; f.ya = this.ya + f.oa; } f.ox = f.x - wx; f.oz = f.z - wz; f.oa = clamp(wrapA(f.ya - this.ya), -.9, .9); } else { f.solto = f.on ? 0 : (f.solto || 0) + dt; f.on = 0; const k = exp(-dt * min(12, 3 + f.solto * 110)); f.ox *= k; f.oz *= k; f.oa *= k; sobe = min(.07, max(hypot(f.ox, f.oz) * .4, abs(f.oa) * .06)); } sobe = f.sob = (f.sob || 0) + (sobe - (f.sob || 0)) * (1 - exp(-dt * (sobe > (f.sob || 0) ? 28 : 11))); ax = wx + f.ox; az = wz + f.oz; // entra e sai macio, senão o joelho dá um tranco quando o pé larga o chão
      }
      let gh = 0; if (chao && o.perto) { gh = clamp(chao(ax, az, this.py + .55) - this.py, -.38, .38); if (o.fora) gh = 0; } const kg = 1 - exp(-dt * (gh > f.gh ? 26 : 16)); f.gh += (gh - f.gh) * kg; f.sobe = sobe; f.lx = (f.ox * cy - f.oz * sy) / s; f.lz = (f.ox * sy + f.oz * cy) / s; if (tr || f.on) desce = min(desce, f.gh);
    }
    this.baixa += (desce - this.baixa) * (1 - exp(-dt * 12)); r[1] += (this.de < 0 ? min(this.de, this.baixa) : this.de + this.baixa) / s; // degrau e pé de baixo pedem a mesma descida: conta uma vez só
    // alcance: abaixa o quadril até os dois pés chegarem, ou sobe até a perna de apoio quase esticar (a captura anda agachada)
    let falta = 0, sobra = 9; for (let l = 0; l < 2; l++) { const f = P[l], p = F[l]; alvo(this, f, p, s); quadril(A, q, r, o.pe[l], CX); const L = (p.la + p.lb) * (modo === 2 ? .996 : .992), dx = p.tx - CX[0], dz = p.tz - CX[2], hz = dx * dx + dz * dz, dy = CX[1] - p.ty; if (hz < L * L) falta = max(falta, dy - sqrt(L * L - hz)); f.tc = modo === 2 && c[l] > .3 ? (f.tc || 0) + dt : 0; if (f.tc) { const M = (p.la + p.lb) * (.9945 - .0085 * sin(PI * clamp(f.tc / .24))); /* o joelho cede ao receber o peso */ sobra = min(sobra, sqrt(max(0, M * M - hz)) - dy); } } if (modo === 2 && !falta && sobra < 9) falta = -clamp(sobra, 0, .034) * (1 - .6 * sstep(2, 3.2, this.v)); this.alc = (this.alc || 0) + (min(falta, modo === 2 ? .035 : .17) - (this.alc || 0)) * (1 - exp(-dt * 20)); r[1] -= this.alc;
    for (let l = 0; l < 2; l++) perna(A, q, r, o.pe[l], F[l]);
  }
  tomba(q, r, I) { if (abs(this.lx) + abs(this.lz) < .002) return; eixo(t0, 1, 0, 0, this.lx); eixo(t1, 0, 0, 1, -this.lz); mul(qr, t0, t1); rot(t2, qr, r[0], r[1], r[2]); r[0] = t2[0]; r[1] = t2[1]; r[2] = t2[2]; pega(t0, q, 0); mul(t1, qr, t0); larga(q, 0, t1); this.torce(q, I.Neck, -this.lx * .45, this.lz * .5); }
  torce(q, i, x, z) { pega(t0, q, i); eixo(t1, 0, 0, 1, x); mul(t2, t0, t1); eixo(t1, 0, 1, 0, z); mul(t3, t2, t1); larga(q, i, t3); }
}
const novoPe = () => ({ q: v4(), bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, la: 0, lb: 0, k: [0, 0, 0] }), PES = [novoPe(), novoPe()], CX = [0, 0, 0], VT = [0, 0, 0];
let RAIZ; // cadeia da raiz até a coxa
export const cadeia = L => { RAIZ = L; };
function base(A, q, r) { const T = A.T; pega(qm, q, 0); let x = r[0], y = r[1], z = r[2]; for (const b of RAIZ) { rot(VT, qm, T[b * 3], T[b * 3 + 1], T[b * 3 + 2]); x += VT[0]; y += VT[1]; z += VT[2]; pega(t0, q, b); mul(t1, qm, t0); qm.set(t1); } CX[0] = x; CX[1] = y; CX[2] = z; }
function quadril(A, q, r, pe, o) { base(A, q, r); const T = A.T, c = pe[0] * 3; rot(VT, qm, T[c], T[c + 1], T[c + 2]); o[0] += VT[0]; o[1] += VT[1]; o[2] += VT[2]; }
// posição da ponta e do tornozelo e giro do pé na pose
function lePe(A, q, r, pe, p) {
  const T = A.T, [c, j, t, d] = pe; quadril(A, q, r, pe, CX); let x = CX[0], y = CX[1], z = CX[2]; pega(t0, q, c); mul(t1, qm, t0); rot(VT, t1, T[j * 3], T[j * 3 + 1], T[j * 3 + 2]); const jx = VT[0], jy = VT[1], jz = VT[2]; pega(t0, q, j); mul(t2, t1, t0); rot(VT, t2, T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); p.la = hypot(jx, jy, jz); p.lb = hypot(...VT); p.tx = x + jx + VT[0]; p.ty = y + jy + VT[1]; p.tz = z + jz + VT[2];
  // joelho em relação à linha quadril-tornozelo: o lado para onde ele dobra
  p.k[0] = jx; p.k[1] = jy; p.k[2] = jz; pega(t0, q, t); mul(p.q, t2, t0); rot(VT, p.q, T[d * 3], T[d * 3 + 1], T[d * 3 + 2]); p.dx = VT[0]; p.dy = VT[1]; p.dz = VT[2]; p.bx = p.tx + VT[0]; p.by = p.ty + VT[1]; p.bz = p.tz + VT[2]; p.ax = p.tx; p.ay = p.ty; p.az = p.tz; p.q0 ||= v4(); p.q0.set(p.q);
}
function alvo(W, f, p, s) { // tornozelo pedido: ponta travada, giro do pé preso e altura do chão
  let dx = p.dx, dz = p.dz; if (abs(f.oa) > .001) { const S = sin(f.oa), C = cos(f.oa); dx = p.dx * C + p.dz * S; dz = p.dz * C - p.dx * S; eixo(t0, 0, 1, 0, f.oa); mul(p.q, t0, p.q0); } else p.q.set(p.q0); p.tx = p.bx + f.lx - dx; p.tz = p.bz + f.lz - dz; p.ty = p.ay + (f.gh + f.sobe) / s;
}
function perna(A, q, r, pe, p) {
  const [c, j, t] = pe, T = A.T; quadril(A, q, r, pe, CX); const pai = qm; let dx = p.tx - CX[0], dy = p.ty - CX[1], dz = p.tz - CX[2], d = hypot(dx, dy, dz), m = (p.la + p.lb) * .997; const e = min(d, m) / d; dx *= e; dy *= e; dz *= e; d = min(d, m); const ux = dx / d, uy = dy / d, uz = dz / d, ca = clamp((p.la * p.la + d * d - p.lb * p.lb) / (2 * p.la * d), -1, 1), sa = sqrt(1 - ca * ca), g = p.k[0] * ux + p.k[1] * uy + p.k[2] * uz;
  let nx = p.k[0] - g * ux, ny = p.k[1] - g * uy, nz = p.k[2] - g * uz; { const w = .03; nx += -ux * uz * w; ny += -uy * uz * w; nz += (1 - uz * uz) * w; } const n = 1 / hypot(nx, ny, nz); nx *= n; ny *= n; nz *= n; const kx = (ux * ca + nx * sa) * p.la, ky = (uy * ca + ny * sa) * p.la, kz = (uz * ca + nz * sa) * p.la;
  pega(t0, q, c); mul(t1, pai, t0); rot(VT, t1, T[j * 3], T[j * 3 + 1], T[j * 3 + 2]); entre(t2, VT[0], VT[1], VT[2], kx, ky, kz); mul(t3, t2, t1); inv(t0, pai); mul(t2, t0, t3); larga(q, c, t2);
  pega(t0, q, j); mul(t1, t3, t0); rot(VT, t1, T[t * 3], T[t * 3 + 1], T[t * 3 + 2]); entre(t2, VT[0], VT[1], VT[2], dx - kx, dy - ky, dz - kz); mul(t0, t2, t1); inv(t1, t3); mul(t2, t1, t0); larga(q, j, t2); inv(t1, t0); mul(t2, t1, p.q); larga(q, t, t2);
}
