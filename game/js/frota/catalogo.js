// Catálogo da frota própria. Cada veículo mora num arquivo ao lado e em dois .bin em data/frota: nome.bin (o que se vê da rua) e nome.perto.bin (detalhe e interior), que pipeline/frota grava juntos.
// Veículo novo: só troque o arquivo dele, que já está na lista (null = ainda não existe). Tudo o que é dele vai ali dentro, som e mostrador também, para duas pessoas nunca mexerem no mesmo arquivo.
// Confira com node pipeline/frota/confere.mjs nome. Nome que não está na lista: um arquivo e uma linha aqui.
// A sala (servidor/src/sala.js) também lê daqui: nada de three nem de DOM neste arquivo e nos dos veículos.
// O nome é minúsculo, começa com letra e tem de 2 a 12 letras ou números; não pode ser moto, bici nem pm, que são de casa.
// Trânsito, vaga, código, letra no mapa, som e sala leem daqui; o modelo só é baixado quando o primeiro aparece.
//   ficha    medidas e física. eixo = [meia bitola da frente, de trás]; zf = z da roda da frente; wb = entre-eixos; r e tw = raio e largura do pneu. As rodas saem daqui, não do .bin
//            jeito = { … } é o caráter: o que muda em relação a PADRAO, em fisica.js (mola, marchas, torque, freio, volante, turbo, 4x4). Todo veículo tem um ponto forte e um fraco; tests/cenarios/carros.js compara todos
//   lugares  onde cada um senta, em metros do carro: em = raiz do corpo (x, chão, z do quadril); quadril = altura; costas = quanto deita; curva = quanto a coluna fecha;
//            pe = [afastamento, assoalho, z do tornozelo, ponta para cima]; volante = [x, y, z, raio]. 0 dirige, os outros são carona
//   rua      peso no trânsito e nas vagas (0 = só por código)     codigo  palavra que faz aparecer, ou lista delas     letra  marca no mapa
//   picape: gl e sg cobrem só a cabine; cacamba na ficha diz onde dá para ficar em pé (formato em game/js/cacamba.js)
//   painel   na ficha: [x, y, meia distância] dos dois mostradores, para quem usa o tipo 5
//   motor    como é o som (os campos de TIPOS, em som/motor.js) e giro = [lenta, corte de giro, volume]; ou som = nome de um tipo que já existe
//   mostrador  desenho do painel visto de dentro (os campos de ESTILO, em cabine.js)       moto    1 = duas rodas, com motociclista
//   Na rua andam poucos modelos por vez (elenco): cada um entra e sai com o passar dos minutos, e o peso em rua diz com que frequência. O elenco sai do relógio, então é o mesmo na tela de todos
import focus from './focus.js'; import gol from './gol.js'; import fusca from './fusca.js'; import opala from './opala.js'; import hilux from './hilux.js'; import xre from './xre.js'; import motorizada from './motorizada.js'; import eletrica from './eletrica.js'; import biz from './biz.js'; import p307 from './p307.js'; import sandero from './sandero.js'; import onix from './onix.js';
// Motos
import titan from './titan.js'; import cg160 from './cg160.js'; import bros from './bros.js'; import ybr from './ybr.js'; import twister from './twister.js'; import lander from './lander.js'; import hornet from './hornet.js'; import rd350 from './rd350.js'; import cb400 from './cb400.js';
// Volkswagen
import golq from './golq.js'; import kombi from './kombi.js'; import saveiro from './saveiro.js'; import santana from './santana.js'; import parati from './parati.js'; import voyage from './voyage.js'; import passat from './passat.js';
// Fiat
import uno from './uno.js'; import strada from './strada.js'; import palio from './palio.js'; import f147 from './f147.js'; import tempra from './tempra.js';
// Chevrolet
import chevette from './chevette.js'; import corsa from './corsa.js'; import monza from './monza.js'; import kadett from './kadett.js'; import omega from './omega.js'; import d20 from './d20.js'; import celta from './celta.js'; import astra from './astra.js'; import vectra from './vectra.js'; import s10 from './s10.js';
// Citroën
import c3 from './c3.js';
// Ford, Honda, Toyota e Hyundai
import escort from './escort.js'; import delrey from './delrey.js'; import corcel from './corcel.js'; import f1000 from './f1000.js'; import fiesta from './fiesta.js'; import ecosport from './ecosport.js'; import civic from './civic.js'; import corolla from './corolla.js'; import hb20 from './hb20.js';
// Caminhões: caminhao: 1 na ficha. Entram no trânsito por uma lista só deles
import l1113 from './l1113.js'; import mb608 from './mb608.js'; import mb710 from './mb710.js'; import l1620 from './l1620.js'; import accelo from './accelo.js'; import atego from './atego.js'; import actros from './actros.js'; import delivery from './delivery.js'; import worker from './worker.js'; import constel from './constel.js'; import f4000 from './f4000.js'; import cargo from './cargo.js'; import fh540 from './fh540.js'; import vm290 from './vm290.js'; import sc113 from './sc113.js'; import sc111 from './sc111.js'; import r450 from './r450.js'; import daily from './daily.js'; import xf530 from './xf530.js'; import hr from './hr.js';
const TODOS = {
  focus, gol, fusca, opala, hilux, xre, motorizada, eletrica, biz, p307, sandero, onix,
  titan, cg160, bros, ybr, twister, lander, hornet, rd350, cb400,
  golq, kombi, saveiro, santana, parati, voyage, passat,
  uno, strada, palio, f147, tempra,
  chevette, corsa, monza, kadett, omega, d20, celta, astra, vectra, s10,
  c3,
  escort, delrey, corcel, f1000, fiesta, ecosport, civic, corolla, hb20,
  l1113, mb608, mb710, l1620, accelo, atego, actros, delivery, worker, constel, f4000, cargo, fh540, vm290, sc113, sc111, r450, daily, xf530, hr,
};
export const FROTA = Object.fromEntries(Object.entries(TODOS).filter(([, c]) => c)); for (const k in FROTA) if (FROTA[k].motor) FROTA[k].som ||= k;
export const eMoto = k => k === 'moto' || !!FROTA[k]?.moto;
// ---------- elenco: quem está na rua agora ----------
export const ELENCO = { carros: 8, motos: 3, fica: 40, agora: () => Date.now() / 6e4 }; // quantos de cada, e de quantos em quantos minutos cada modelo é sorteado de novo
const RUA = Object.entries(FROTA).filter(([, c]) => c.rua && !c.caminhao).map(([k, c], i) => ({ k, p: c.rua, moto: !!c.moto, i })), CG = { k: 'moto', p: .14, moto: true }; // a CG é desenhada pelo próprio jogo e não baixa nada: está sempre na rua, como o Fusca
const soma = L => L.reduce((s, r) => s + r.p, 0), MOTOS = soma([...RUA, CG].filter(r => r.moto)) / soma([...RUA, CG]);
const FIXO = [0, 1].map(m => { const L = [...RUA, CG].filter(r => +r.moto === m); return L.find(r => r.k === (m ? 'moto' : 'fusca')).p / soma(L); });
const acaso = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
let feito = -1, atual = null; export function elenco() {
  const m = Math.floor(ELENCO.agora()); if (m === feito) return atual; feito = m; const nota = r => Math.max(acaso(r.i, Math.floor(m / ELENCO.fica + acaso(r.i, -5))), 1e-9) ** (1 / Math.sqrt(r.p)), L = RUA.filter(r => r.k !== 'fusca').map(r => [nota(r), r]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const carros = [...RUA.filter(r => r.k === 'fusca'), ...L.filter(r => !r.moto).slice(0, ELENCO.carros - 1)], motos = [CG, ...L.filter(r => r.moto).slice(0, ELENCO.motos)]; return atual = { carros, motos };
}
// u de 0 a 1; no mesmo minuto o mesmo sorteio dá o mesmo veículo em toda tela. serve = filtro de quem pode sair
// Carro ou moto, e Fusca ou CG, saem na proporção do catálogo inteiro; o resto se divide entre os do elenco
export function daRua(u, serve) {
  const E = elenco(), m = u < MOTOS, L = E[m ? 'motos' : 'carros'], F = FIXO[+m]; u = m ? u / MOTOS : (u - MOTOS) / (1 - MOTOS); if (u < F) return L[0].k; const R = L.slice(1).filter(r => !serve || serve(r.k)); u = (u - F) / (1 - F) * soma(R);
  for (const r of R) if ((u -= r.p) < 0) return r.k; return L[0].k;
}
