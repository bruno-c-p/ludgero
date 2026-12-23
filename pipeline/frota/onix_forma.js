// Onix hatch LT Turbo 2020 (segunda geração), cinco portas: a pele do carro como campo implícito. Medidas reais: 4,16 x 1,74 x 1,47 m, entre-eixos 2,55 m.
// As medidas saem de oito fotos cruzadas: 40 pontos do carro achados em cada uma dão a posição das câmeras e o ponto no espaço. A lateral é uma superfície esticada entre as linhas de caráter (soleira,
// concha, barriga, ombro, cintura, teto), cada uma com altura e largura ao longo do carro; frente, capô, para-brisa, teto e traseira cortam essa lateral.
import { spline, suave, mix, implicita } from './geo.js';
export const EIXO = { zd: 1.14, zt: -1.411, r: .305, xd: .742, xt: .742 };
export const ARCO = { d: { z: 1.148, y: .300, r: .374 }, t: { z: -1.411, y: .300, r: .374 } };
// curva por pontos [t, valor], reta para fora das pontas
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
// a mesma curva numa tabela com valor e inclinação: a pele é consultada milhões de vezes
const tab = (f, a, b, h = .02) => { const n = Math.ceil((b - a) / h), V = new Float64Array(n + 2), D = new Float64Array(n + 2); for (let i = 0; i <= n + 1; i++) { const t = a + i * h; V[i] = f(t); D[i] = (f(t + 1e-4) - f(t - 1e-4)) / 2e-4 * h; } return t => { const u = Math.min(n, Math.max(0, (t - a) / h)), i = Math.min(n - 1, Math.floor(u)), x = u - i, y = x * x, z = y * x; return V[i] * (2 * z - 3 * y + 1) + D[i] * (z - 2 * y + x) + V[i + 1] * (3 * y - 2 * z) + D[i + 1] * (z - y); }; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const Z0 = -2.4, Z1 = 2.2, porZ = (...P) => tab(fn(...P.sort((a, b) => a[0] - b[0])), Z0, Z1);
// ---- linhas da lateral: [altura(z), meia largura(z), 1 = quina viva] ----
export const concha = porZ([2.1, .306], [1.5, .308], [1.0, .318], [.70, .328], [.40, .341], [.0, .358], [-.34, .379], [-.56, .392], [-.72, .411], [-.85, .436], [-.98, .462], [-1.15, .470], [-1.5, .420], [-2.1, .400]); // fio de baixo das portas
export const conchaA = porZ([2.1, .360], [1.5, .345], [1.0, .330], [.70, .345], [.36, .378], [-.06, .434], [-.34, .458], [-.56, .463], [-.75, .458], [-.87, .456], [-.98, .476], [-1.15, .490], [-1.5, .475], [-2.1, .465]);
const conchaB = porZ([2.1, .43], [1.5, .42], [1.0, .40], [.70, .405], [.47, .425], [.20, .456], [-.06, .488], [-.34, .506], [-.56, .511], [-.77, .505], [-.95, .508], [-1.15, .525], [-1.5, .535], [-2.1, .535]);
export const ombro = porZ([2.0, .70], [1.7, .755], [1.4, .802], [1.07, .836], [.71, .855], [.36, .875], [-.06, .894], [-.29, .900], [-.40, .898], [-.50, .889], [-.62, .870], [-.77, .840], [-.90, .808], [-1.05, .776], [-1.25, .752], [-1.5, .745], [-1.8, .745], [-2.1, .745]);
export const cintura = porZ([2.0, .86], [1.5, .885], [1.1, .912], [.77, .934], [.36, .955], [-.02, .975], [-.30, .995], [-.78, 1.028], [-1.08, 1.047], [-1.33, 1.076], [-1.47, 1.090], [-1.7, 1.092], [-2.1, 1.08]);
const some = (a, b, t) => z => mix(a(z), b(z), t), dz = (z, a, b, c, d) => suave(a, b, z) * suave(d, c, z);
const barriga = porZ([2.1, .735], [1.95, .772], [1.80, .805], [1.62, .835], [1.40, .858], [1.14, .866], [.80, .860], [.40, .857], [.0, .855], [-.40, .853], [-.80, .853], [-1.1, .858], [-1.41, .866], [-1.62, .864], [-1.78, .850], [-1.92, .824], [-2.05, .785], [-2.2, .725]);
const dobra = z => dz(z, -.15, .45, 1.55, 1.10); // na porta da frente não há concha: a chapa só vai caindo para dentro até a soleira
const LINHAS = [
  [z => .14, z => barriga(z) - .062 - .012 * dobra(z)], [z => .215, z => barriga(z) - .040 - .014 * dobra(z)], [z => .272, z => barriga(z) - .024 - .015 * dobra(z)],
  [concha, z => barriga(z) - .012 - .017 * dobra(z), 1],
  [conchaA, z => barriga(z) - .012 - .021 * dz(z, -.97, -.72, .02, .75) - .016 * dobra(z)],
  [conchaB, z => barriga(z) - .010 - .010 * dz(z, -1.0, -.72, .05, .75) - .009 * dobra(z)],
  [z => .610, z => barriga(z) - .0005], [z => mix(.610, ombro(z), .55), barriga],
  [ombro, z => barriga(z) - porZombro(z), 1],
  [some(ombro, cintura, .34), z => mix(barriga(z) - porZombro(z), xCintura(z), .30) + salto(z)], [some(ombro, cintura, .70), z => mix(barriga(z) - porZombro(z), xCintura(z), .68) + salto(z) * .9],
  [cintura, z => xCintura(z)],
  [z => 1.14 + .0 * z, porZ([.9, .728], [.5, .735], [.0, .737], [-.4, .738], [-.9, .728], [-1.2, .702], [-1.45, .658], [-1.6, .640], [-1.8, .612], [-2.1, .55])],
  [z => 1.22, porZ([.9, .690], [.5, .706], [.0, .711], [-.4, .712], [-.9, .701], [-1.2, .675], [-1.45, .628], [-1.6, .606], [-1.8, .580], [-2.1, .53])],
  [z => 1.30, porZ([.9, .640], [.5, .662], [.0, .672], [-.4, .673], [-.9, .662], [-1.2, .637], [-1.45, .597], [-1.6, .578], [-1.8, .556], [-2.1, .51])],
  [z => 1.38, porZ([.9, .570], [.5, .600], [.0, .618], [-.4, .621], [-.9, .611], [-1.2, .590], [-1.45, .560], [-1.6, .546], [-1.8, .530], [-2.1, .49])],
  [z => 1.52, porZ([.9, .43], [.0, .490], [-.9, .490], [-1.6, .47], [-2.1, .44])],
];
var porZombro, xCintura, salto;
porZombro = porZ([2.0, .055], [1.6, .045], [1.3, .038], [1.07, .032], [.7, .021], [.3, .018], [-.3, .017], [-.7, .011], [-1.0, .004], [-1.41, .003], [-1.8, .004], [-2.1, .006]);
xCintura = porZ([2.0, .56], [1.6, .665], [1.3, .700], [1.05, .722], [.77, .750], [.36, .757], [-.02, .756], [-.39, .752], [-.78, .741], [-1.1, .722], [-1.33, .698], [-1.48, .682], [-1.62, .672], [-1.8, .645], [-2.1, .58]);
salto = porZ([2.0, .012], [1.3, .012], [.7, .006], [.0, .004], [-.4, .004], [-.8, .010], [-1.1, .016], [-1.5, .024], [-1.8, .024], [-2.1, .02]); // o ombro é cheio, mais ainda em cima da roda de trás
// Superfície esticada entre linhas: em cada estação t, Hermite na altura entre os pontos das linhas; na quina viva a inclinação de um lado não passa para o outro
const leque = LINHAS => {
  const N = LINHAS.length, Y = new Float64Array(N), X = new Float64Array(N), A = new Float64Array(N), B = new Float64Array(N); let tc = NaN;
  return (y, t) => {
    if (t !== tc) {
      tc = t; for (let i = 0; i < N; i++) { Y[i] = LINHAS[i][0](t); X[i] = LINHAS[i][1](t); if (i && Y[i] < Y[i - 1] + .004) Y[i] = Y[i - 1] + .004; }
      for (let j = 0; j < N; j++) { const p = j ? Y[j] - Y[j - 1] : 1, q = j < N - 1 ? Y[j + 1] - Y[j] : 1, a = j ? (X[j] - X[j - 1]) / p : 0, b = j < N - 1 ? (X[j + 1] - X[j]) / q : 0; if (!j) A[j] = B[j] = b; else if (j === N - 1) A[j] = B[j] = a; else if (LINHAS[j][2]) { A[j] = a; B[j] = b; } else A[j] = B[j] = (a * q + b * p) / (p + q); }
    }
    if (y <= Y[0]) return X[0] + (y - Y[0]) * B[0]; if (y >= Y[N - 1]) return X[N - 1] + (y - Y[N - 1]) * A[N - 1]; let i = 0; while (Y[i + 1] < y) i++; const h = Y[i + 1] - Y[i], u = (y - Y[i]) / h, v = u * u, w = v * u; return X[i] * (2 * w - 3 * v + 1) + B[i] * h * (w - 2 * v + u) + X[i + 1] * (3 * v - 2 * w) + A[i + 1] * h * (w - v);
  };
};
const macio = (f, e = .0035) => (y, t) => .5 * f(y, t) + .25 * (f(y - e, t) + f(y + e, t)); // quina com raio de 7 mm
const lateral = macio(leque(LINHAS));
// ---- frente, capô, vidro, teto e traseira no meio do carro ----
const porX = (...P) => tab(fn([-P[1][0], P[1][1]], ...P), 0, 1.0); // simétrica em x = 0
export const cristaF = porX([0, .575], [.49, .577], [.6, .577], [.7, .586], [.77, .604], [.85, .640], [.95, .69]), queixo = porX([0, .270], [.39, .269], [.475, .253], [.533, .255], [.616, .272], [.739, .311], [.85, .325], [.95, .33]), pontaCapo = porX([0, .723], [.28, .731], [.45, .741], [.552, .762], [.635, .792], [.70, .806], [.85, .82], [.95, .83]);
const frente = macio(leque([
  [x => .150, porX([0, 1.80], [.5, 1.76], [.7, 1.66], [.85, 1.48], [.95, 1.30])],
  [porX([0, .212], [.376, .202], [.478, .186], [.631, .202], [.749, .238], [.85, .25], [.95, .255]), porX([0, 1.945], [.4, 1.908], [.5, 1.875], [.63, 1.800], [.75, 1.680], [.85, 1.50], [.95, 1.26]), 1],
  [queixo, porX([0, 2.012], [.39, 1.983], [.475, 1.953], [.533, 1.922], [.616, 1.858], [.739, 1.732], [.85, 1.54], [.95, 1.30]), 1],
  [porX([0, .332], [.39, .333], [.5, .325], [.62, .336], [.74, .364], [.85, .375], [.95, .38]), porX([0, 1.980], [.39, 1.955], [.5, 1.910], [.62, 1.828], [.74, 1.700], [.85, 1.51], [.95, 1.27])],
  [x => .450, porX([0, 1.985], [.446, 1.950], [.55, 1.882], [.65, 1.803], [.765, 1.678], [.85, 1.525], [.95, 1.29])],
  [cristaF, porX([0, 1.990], [.3, 1.975], [.493, 1.940], [.6, 1.874], [.7, 1.780], [.77, 1.693], [.85, 1.55], [.95, 1.33]), 1],
  [porX([0, .655], [.46, .662], [.6, .664], [.85, .71], [.95, .74]), porX([0, 1.972], [.3, 1.945], [.463, 1.885], [.6, 1.800], [.7, 1.712], [.77, 1.620], [.85, 1.48], [.95, 1.27])],
  [pontaCapo, porX([0, 1.930], [.28, 1.905], [.45, 1.842], [.552, 1.768], [.635, 1.680], [.70, 1.592], [.766, 1.47], [.85, 1.30], [.95, 1.08])],
  [x => pontaCapo(x) + .10, porX([0, 1.86], [.28, 1.83], [.45, 1.76], [.552, 1.68], [.635, 1.59], [.70, 1.50], [.766, 1.37], [.85, 1.18], [.95, .95])],
]));
export const cristaT = porX([0, .607], [.3, .612], [.45, .645], [.6, .684], [.72, .699], [.85, .706], [.95, .71]), cristaB = porX([0, .388], [.35, .392], [.5, .425], [.62, .455], [.737, .464], [.85, .466], [.95, .466]);
export const degrau = porX([0, 1.017], [.45, 1.022], [.6, 1.030], [.95, 1.05]);
const tras = macio(leque([
  [x => .16, porX([0, -1.97], [.4, -1.94], [.7, -1.84], [.85, -1.73], [.95, -1.6])],
  [x => .253, porX([0, -2.090], [.4, -2.052], [.6, -1.985], [.774, -1.895], [.87, -1.79], [.95, -1.66])],
  [cristaB, porX([0, -2.172], [.35, -2.138], [.553, -2.078], [.65, -2.038], [.737, -1.988], [.80, -1.930], [.87, -1.83], [.95, -1.68]), 1],
  [porX([0, .500], [.4, .505], [.6, .540], [.75, .555], [.95, .56]), porX([0, -2.148], [.4, -2.103], [.553, -2.050], [.65, -2.006], [.757, -1.950], [.82, -1.895], [.87, -1.822], [.95, -1.67])],
  [cristaT, porX([0, -2.180], [.3, -2.150], [.43, -2.115], [.6, -2.046], [.72, -1.978], [.80, -1.910], [.87, -1.82], [.95, -1.68]), 1],
  [porX([0, .688], [.45, .715], [.6, .745], [.72, .768], [.95, .79]), porX([0, -2.147], [.3, -2.115], [.45, -2.078], [.6, -2.020], [.72, -1.950], [.80, -1.899], [.87, -1.815], [.95, -1.675])],
  [porX([0, .755], [.45, .778], [.6, .805], [.95, .84]), porX([0, -2.116], [.3, -2.087], [.45, -2.050], [.6, -1.994], [.72, -1.926], [.80, -1.874], [.87, -1.790], [.95, -1.65])],
  [x => .87, porX([0, -2.097], [.3, -2.068], [.45, -2.031], [.555, -1.993], [.65, -1.944], [.75, -1.868], [.82, -1.795], [.95, -1.58])],
  [x => .95, porX([0, -2.108], [.3, -2.075], [.45, -2.031], [.555, -1.985], [.65, -1.920], [.75, -1.815], [.82, -1.72], [.95, -1.49])],
  [degrau, porX([0, -2.114], [.3, -2.072], [.45, -2.012], [.555, -1.938], [.65, -1.835], [.75, -1.70], [.95, -1.37]), 1],
  [porX([0, 1.052], [.45, 1.060], [.6, 1.075], [.95, 1.09]), porX([0, -2.046], [.3, -2.000], [.45, -1.930], [.555, -1.848], [.625, -1.772], [.75, -1.61], [.95, -1.30])],
  [x => 1.160, porX([0, -1.928], [.3, -1.888], [.45, -1.820], [.555, -1.735], [.65, -1.628], [.8, -1.42], [.95, -1.2])],
  [x => 1.300, porX([0, -1.762], [.3, -1.720], [.45, -1.648], [.57, -1.553], [.7, -1.40], [.95, -1.1])],
  [x => 1.45, porX([0, -1.58], [.3, -1.54], [.5, -1.45], [.7, -1.28], [.95, -1.0])],
]));
const capo = porZ([.3, 1.030], [.7, 1.010], [.93, .990], [1.12, .967], [1.27, .943], [1.45, .908], [1.62, .867], [1.76, .826], [1.86, .788], [1.93, .752], [2.02, .70]);
const teto = porZ([-1.95, 1.345], [-1.712, 1.386], [-1.5, 1.413], [-1.23, 1.440], [-1.0, 1.455], [-.7, 1.462], [-.45, 1.461], [-.287, 1.456], [-.1, 1.438], [.1, 1.405], [.3, 1.355]);
const brisa = tab(fn([.90, 1.10], [.97, .965], [1.029, .860], [1.088, .756], [1.143, .652], [1.197, .548], [1.244, .447], [1.298, .336], [1.341, .238], [1.385, .125], [1.42, .02], [1.47, -.14]), .1, 1.6);
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const recuoBrisa = (x, y = 1.0) => mix(.145, .215, suave(1.0, 1.35, y)) * x * x + .03 * x ** 4;
export const vincoX = z => mix(.610, .405, suave(.95, 1.86, z)); // dois ressaltos do capô, do pé da coluna até a grade
// distância até a boca do para-lama, a partir da borda
const naRoda = (z, y) => { const a = z > 0 ? ARCO.d : ARCO.t; return Math.hypot(z - a.z, y - a.y) - a.r; };
function pele(p) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  // lateral, com o alargamento em volta das rodas: aba quase de pé até 5,5 cm da boca e a chapa caindo para dentro depois dela
  let lx = lateral(y, z); { const d = naRoda(z, y); if (d < .30 && y < .86) lx += .0095 * (d < .055 ? 1 - (.055 - Math.max(d, 0)) * 3 : Math.exp(-((d - .055) / .060))) * suave(.84, .66, y) * mix(.45, 1, suave(.25, .5, y)); }
  const L = x - lx;
  const res = suave(.035, -.012, x - vincoX(z)) * .013 * suave(1.95, 1.80, z) * suave(.93, 1.10, z);
  const C = (y - res - (capo(z) - .115 * x2 - .135 * x2 * x2)) * .96, F = z - frente(y, x), nariz = smax(C, F, .030);
  const T = y - (teto(z) - .055 * x2 - .10 * x2 * x2), B = (z - (brisa(y) - recuoBrisa(x, y))) * incl(brisa, y), cima = smax(smax(T, B, .045), .84 - y, .02);
  const R = (tras(y, x) - z) * mix(1, .78, suave(1.02, 1.08, y));
  let f = smax(smin(nariz, cima, .022), R, .030); f = smax(f, L, y > 1.2 ? .085 : z > 1.2 ? mix(.060, .035, suave(1.3, 1.7, z)) : mix(.060, .085, suave(1.0, 1.2, y)));
  // aerofólio: a ponta do teto passa por cima do vigia
  if (y > 1.22 && z < -1.3) { const t = teto(z) - .055 * x2 - .10 * x2 * x2, ponta = smax(smax(y - t, 1.342 - .036 * x2 + .5 * Math.max(0, z + 1.60) - y, .010), smax(-1.740 + .17 * x2 - z, x - .575 + .20 * Math.max(0, -1.56 - z), .030), .016); f = smin(f, ponta, .004); }
  return f;
}
export const S = implicita(pele);
