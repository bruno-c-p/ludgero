import { THREE, solta } from '../core.js';
import { FROTA, BUILDERS, PLATES, uniformsFor, mat, mkMesh, shadowMesh, pieceOf, piecesOf, request, isLoaded } from './index.js';
const PX = 4, PY = 8, W = 200, H = 160; let tex = null;
function signs() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = PX * W; c.height = PY * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  PLATES.forEach((t, i) => { g.save(); g.translate(i % PX * W, (i / PX | 0) * H); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#14389a'; g.fillRect(0, 0, W, 24); g.fillStyle = '#fff'; g.font = '700 16px sans-serif'; g.fillText('BRASIL', W / 2, 13); g.fillStyle = '#111'; g.font = '700 62px "Liberation Sans Narrow","Arial Narrow",Arial,sans-serif'; for (let k = 0; k < 3; k++) g.fillText(t[k], 52 + k * 48, 57, 40); for (let k = 0; k < 4; k++) g.fillText(t[3 + k], 34 + k * 44, 121, 38); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); g.restore(); });
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return solta(tex);
}
BUILDERS.duas = (name, color, sd = Math.random() * 9) => {
  if (!isLoaded(name)) request(name); const { ficha: S, lugares: places } = FROTA[name], G = k => pieceOf(name, k), u = uniformsFor(S, color, sd); u.uPlacas.value = signs(); u.uLcd = { value: new THREE.Vector3() }; const mp = mat(u, 'P'), ml = mat(u, 'L');
  const g = new THREE.Group(), body = new THREE.Group(), near = new THREE.Group(), N = () => new THREE.Group(), { pv: [py, pz], rk } = S.garfo; g.name = name; g.add(body);
  const E = N(), dir = N(), I = N(), J = N(); E.position.set(0, py, pz); E.rotation.x = -rk; I.rotation.x = rk; J.position.set(0, -py, -pz); E.add(dir); dir.add(I); I.add(J); J.add(mkMesh(G('garfo0'), mp)); near.add(mkMesh(G('corpo0'), mp), E, shadowMesh(piecesOf(name)));
  const wheels = [[J, 'roda0', S.r, S.zf], [near, 'roda0t', S.rt ?? S.r, S.zf - S.wb]].map(([parent, k, r, z]) => { const w = N(); w.add(mkMesh(G(k), mp)); w.position.set(0, r, z); w.r = r; parent.add(w); return w; });
  let pezinho = null; if (S.pezinho) { pezinho = mkMesh(G('pezinho'), mp); pezinho.position.set(...S.pezinho); near.add(pezinho); }
  let mv = null; if (S.vidros) { mv = mat(u, 'V'); for (const [k, parent] of [['vidro0', near], ['vidroG0', J]]) { parent.add(mkMesh(G(k), mv, 1)); } }
  let pedal = null; if (S.pose.bb) { pedal = N(); pedal.position.set(0, ...S.pose.bb); pedal.add(mkMesh(G('manivela0'), mp)); pedal.footboards = [1, -1].map(s => { const e = mkMesh(G('estribo0'), mp); e.position.z = s * S.pose.pv; e.rotation.order = 'YXZ'; if (s < 0) e.rotation.y = Math.PI; pedal.add(e); return e; }); near.add(pedal); }
  const L = new THREE.LOD(), n1 = N(), n2 = mkMesh(G('inteiro2'), ml); n1.add(mkMesh(G('inteiro1'), ml), shadowMesh(piecesOf(name))); n2.castShadow = true; L.addLevel(near, 0); L.addLevel(n1, 14, .06); L.addLevel(n2, 55, .06); body.add(L);
  const p = S.pose; return { g, body, wheels, dir, pezinho, pedal, u, S, type: name, mats: mv ? [mp, ml, mv] : [mp, ml], perto: near, pose: p, lugares: places, seat: [0, p.senta[0] - 1.045, p.senta[1] - .1], hx: S.w, hz: S.L / 2, h: S.h, moto: 1, bici: 0 };
};
