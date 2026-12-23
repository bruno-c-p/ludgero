// Catálogo da frota própria. Veículo novo: um arquivo ao lado (como gol.js), uma linha aqui e o .bin em data/frota. A sala (servidor/src/sala.js) também lê daqui: nada de three nem de DOM neste arquivo e nos dos veículos.
// O nome é minúsculo, começa com letra e tem de 2 a 12 letras ou números; não pode ser moto, bici nem pm, que são de casa.
// Trânsito, vaga, código, letra no mapa, som e sala leem daqui; o modelo só é baixado quando o primeiro aparece.
//   ficha    medidas e física. eixo = [meia bitola da frente, de trás]; zf = z da roda da frente; wb = entre-eixos; r e tw = raio e largura do pneu. As rodas saem daqui, não do .bin
//            jeito = { … } é o caráter: o que muda em relação a PADRAO, em fisica.js (mola, marchas, torque, freio, volante, turbo, 4x4). Todo veículo tem um ponto forte e um fraco; tests/cenarios/carros.js compara todos
//   lugares  onde cada um senta, em metros do carro: em = raiz do corpo (x, chão, z do quadril); quadril = altura; costas = quanto deita; curva = quanto a coluna fecha;
//            pe = [afastamento, assoalho, z do tornozelo, ponta para cima]; volante = [x, y, z, raio]. 0 dirige, os outros são carona
//   rua      peso no trânsito e nas vagas (0 = só por código)     codigo  palavra que faz aparecer, ou lista delas     letra  marca no mapa
//   picape: gl e sg cobrem só a cabine; cacamba na ficha diz onde dá para ficar em pé (formato em game/js/cacamba.js)
//   painel   na ficha: [x, y, meia distância] dos dois mostradores, para quem usa o tipo 5
//   som      tipo em GIRO (audio.js) e TIPOS (som/motor.js)       moto    1 = duas rodas, com motociclista
import focus from './focus.js'; import gol from './gol.js'; import fusca from './fusca.js'; import opala from './opala.js'; import hilux from './hilux.js'; import xre from './xre.js'; import motorizada from './motorizada.js'; import eletrica from './eletrica.js'; import biz from './biz.js'; import p307 from './p307.js'; import sandero from './sandero.js'; import onix from './onix.js';
export const FROTA = { focus, gol, fusca, opala, hilux, xre, motorizada, eletrica, biz, p307, sandero, onix };
const RUA = [...Object.entries(FROTA).map(([k, c]) => [k, c.rua || 0]), ['moto', .14]], SOMA = RUA.reduce((s, r) => s + r[1], 0);
export const daRua = u => { u *= SOMA; for (const [k, p] of RUA) if ((u -= p) < 0) return k; return 'fusca'; }; // u de 0 a 1; o mesmo sorteio dá o mesmo veículo em toda tela
export const eMoto = k => k === 'moto' || !!FROTA[k]?.moto;
