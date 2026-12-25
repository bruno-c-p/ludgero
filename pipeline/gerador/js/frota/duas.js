// Montagem de qualquer veículo de duas rodas feito em pipeline/frota. Tudo vem da ficha, em metros do veículo (origem no chão, entre as rodas; frente +Z, esquerda +X):
//   rt raio da roda de trás; garfo { pv: [y, z] de um ponto do eixo de direção, rk: ângulo do garfo }; pezinho [x, y, z] do pino do descanso
//   o clarão do farol e da lanterna à noite sai das lentes do modelo (luzes.js)
//   grau, lido por grau.js: { eq, raspa, cauda, sobe, cai, segura, min }, tudo opcional; sem ele vale o jeito da CG
//   pose, lida por montaria.js: punho (centro da manopla esquerda, direção reta); pe, pe2 (ponta do pé de quem dirige e da garupa); senta, senta2 (quadril: [y, z]); tronco (quanto a coluna vai para a frente);
//     bb e pv (só bicicleta: centro do pé de vela [y, z] e tamanho do braço; aí o .bin traz também manivela0 e estribo0); mao2 (mãos da garupa); tanque (onde a direita apoia ao montar); chao [x, z] do pé esquerdo parado; passa (altura da perna ao passar por cima: começo e meio); olho [y, z] da câmera de dentro; parado (quanto deita apoiada no pé)
// Peças: corpo0, garfo0, roda0, roda0t, pezinho (se houver), inteiro1, inteiro2. Devolve o mesmo que mkMoto em cars.js.
import { THREE, solta } from '../core.js';
import { FROTA, MONTA, PLACAS, uniformes, mat, malha, sombra, peca, pecas, pede, tem } from './index.js';
const PX = 4, PY = 8, W = 200, H = 160; let tex = null;
// placa de moto: as mesmas letras das placas de carro, em duas linhas
function placas() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = PX * W; c.height = PY * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  PLACAS.forEach((t, i) => { g.save(); g.translate(i % PX * W, (i / PX | 0) * H); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#14389a'; g.fillRect(0, 0, W, 24); g.fillStyle = '#fff'; g.font = '700 16px sans-serif'; g.fillText('BRASIL', W / 2, 13); g.fillStyle = '#111'; g.font = '700 62px "Liberation Sans Narrow","Arial Narrow",Arial,sans-serif'; for (let k = 0; k < 3; k++) g.fillText(t[k], 52 + k * 48, 57, 40); for (let k = 0; k < 4; k++) g.fillText(t[3 + k], 34 + k * 44, 121, 38); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); g.restore(); });
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return solta(tex);
}
MONTA.duas = (nome, cor, sd = Math.random() * 9) => {
  if (!tem(nome)) pede(nome); const { ficha: S, lugares } = FROTA[nome], G = k => peca(nome, k), u = uniformes(S, cor, sd); u.uPlacas.value = placas(); u.uLcd = { value: new THREE.Vector3() }; const mp = mat(u, 'P'), ml = mat(u, 'L');
  const g = new THREE.Group(), body = new THREE.Group(), perto = new THREE.Group(), N = () => new THREE.Group(), { pv: [py, pz], rk } = S.garfo; g.name = nome; g.add(body);
  // o garfo gira em volta do próprio eixo inclinado: E deita, dir esterça, I desfaz, J volta para a origem do veículo
  const E = N(), dir = N(), I = N(), J = N(); E.position.set(0, py, pz); E.rotation.x = -rk; I.rotation.x = rk; J.position.set(0, -py, -pz); E.add(dir); dir.add(I); I.add(J); J.add(malha(G('garfo0'), mp)); perto.add(malha(G('corpo0'), mp), E, sombra(pecas(nome)));
  const wheels = [[J, 'roda0', S.r, S.zf], [perto, 'roda0t', S.rt ?? S.r, S.zf - S.wb]].map(([pai, k, r, z]) => { const w = N(); w.add(malha(G(k), mp)); w.position.set(0, r, z); w.r = r; pai.add(w); return w; });
  let pezinho = null; if (S.pezinho) { pezinho = malha(G('pezinho'), mp); pezinho.position.set(...S.pezinho); perto.add(pezinho); }
  // lentes de vidro de farol e piscas, com vidros: 1 na ficha: vidro0 no corpo, vidroG0 na direção
  let mv = null; if (S.vidros) { mv = mat(u, 'V'); for (const [k, pai] of [['vidro0', perto], ['vidroG0', J]]) { pai.add(malha(G(k), mv, 1)); } }
  // pé de vela gira em X; cada pedal desfaz o giro e fica deitado
  let pedal = null; if (S.pose.bb) { pedal = N(); pedal.position.set(0, ...S.pose.bb); pedal.add(malha(G('manivela0'), mp)); pedal.estribos = [1, -1].map(s => { const e = malha(G('estribo0'), mp); e.position.z = s * S.pose.pv; e.rotation.order = 'YXZ'; if (s < 0) e.rotation.y = Math.PI; pedal.add(e); return e; }); perto.add(pedal); }
  const L = new THREE.LOD(), n1 = N(), n2 = malha(G('inteiro2'), ml); n1.add(malha(G('inteiro1'), ml), sombra(pecas(nome))); n2.castShadow = true; L.addLevel(perto, 0); L.addLevel(n1, 14, .06); L.addLevel(n2, 55, .06); body.add(L);
  const p = S.pose; return { g, body, wheels, dir, pezinho, pedal, u, S, type: nome, mats: mv ? [mp, ml, mv] : [mp, ml], perto, pose: p, lugares, seat: [0, p.senta[0] - 1.045, p.senta[1] - .1], hx: S.w, hz: S.L / 2, h: S.h, moto: 1, bici: 0 };
};
