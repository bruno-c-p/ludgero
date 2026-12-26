// A página da versão em Blood sai da página do jogo: node pipeline/blood/pagina.mjs. Capa, pausa, opções, controles, créditos e tudo o que aparece por cima
// da imagem são os mesmos elementos com o mesmo estilo; só mudam os caminhos, onde se desenha e quem liga os botões (game/blood/comando.js e painel.js).
import fs from 'fs';
const R = new URL('../../game/', import.meta.url), le = f => fs.readFileSync(new URL(f, R), 'utf8'); let t = le('index.html');
const troca = (de, por) => { const n = t.split(de).length - 1; if (n !== 1) throw Error(`${n} vezes na página: ${de}`); t = t.replace(de, () => por); };
const a = t.indexOf('<script type="importmap">'), b = t.lastIndexOf('</body>'); if (a < 0 || b < a) throw Error('a página do jogo mudou: não achei os scripts');
// ---- botões de dedo: um grande onde o polegar direito descansa e três em arco em volta dele (dedo.css põe cada lugar) ----
// lugar: g o grande, a1 a3 o arco da esquerda para cima, topo ao lado da pausa. data-k é a tecla, data-q em que situações aparece (painel.js põe a situação em body[data-m45])
const DESENHOS = {
  soco: 'M7 11V8.5a1.5 1.5 0 0 1 3 0V11m0-3.5V7a1.5 1.5 0 0 1 3 0v4m0-3a1.5 1.5 0 0 1 3 0v5.5c0 3.6-2.4 6.5-6 6.5s-6-2.5-6-6v-2a1.5 1.5 0 0 1 3 0',
  tiro: 'M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M12 12h.01M17.5 12a5.5 5.5 0 1 1-11 0a5.5 5.5 0 0 1 11 0',
  mira: 'M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4M12 12h.01',
  arma: 'M1.5 7h20l1 1v3.5H14c-.2 2-1.5 3.200-3.500 3.200H9.400L8 20.500H2.500L4.400 11.500H1.500z',
  pula: 'M12 4v11M6.500 9.500L12 4l5.500 5.500M5 20h14',
  drone: 'M9.500 9.500h5v5h-5zM9.500 9.500L6 6M14.500 9.500L18 6M9.500 14.500L6 18M14.500 14.500L18 18M8.500 5.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M20.500 5.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M8.500 18.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M20.500 18.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0',
  camera: 'M3.500 8h3.500l1.800-3h6.400L17 8h3.500v11h-17zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0',
  pausa: 'M9 5v14M15 5v14',
  sai: 'M10 4H5v16h5M9 12h11M16 8l4 4-4 4',
  buzina: 'M4 10v4h3l6 4V6l-6 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  freio: 'M19 12a7 7 0 1 1-14 0a7 7 0 0 1 14 0M10.500 15.500v-7h2.200a2.200 2.200 0 0 1 0 4.400h-2.200M3.500 6a10 10 0 0 0 0 12M20.500 6a10 10 0 0 1 0 12',
  grau: 'M9 17a3 3 0 1 1-6 0a3 3 0 0 1 6 0M20 8a3 3 0 1 1-6 0a3 3 0 0 1 6 0M8 15l7-6M4 9l3-5',
  farol: 'M11 6c-4 0-7 2.500-7 6s3 6 7 6zM14 7.500h6M14 12h7M14 16.500h6',
  sobe: 'M6 11l6-6 6 6M6 18l6-6 6 6',
  desce: 'M6 6l6 6 6-6M6 13l6 6 6-6',
  guarda: 'M4 8h14l-3-3M20 16H6l3 3',
  volta: 'M12 4v10M7 10l5 5 5-5M5 20h14',
  nada: 'M3 16c1.500-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0M3 20c1.500-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0M6 12l5-4 3 3 3.500-1M18 6a1.500 1.500 0 1 1-3 0a1.500 1.500 0 0 1 3 0',
};
const BOTOES = [ // [lugar, tecla, situações, desenho, nome]
  ['g', 'Fogo', 'pe', 'soco', 'Soco'], ['a1', 'Space', 'pe arma', 'pula', 'Pular'], ['a2', 'KeyQ', 'pe', 'arma', 'Arma'], ['a3', 'KeyZ', 'pe', 'drone', 'Drone'],
  ['g fogo', 'Fogo', 'arma', 'tiro', 'Atirar'], ['a2', 'Mira', 'arma', 'mira', 'Mira'], ['a3', 'KeyQ', 'arma', 'guarda', 'Guardar'],
  ['g', 'Space', 'carro moto', 'freio', 'Freio'], ['a1', 'KeyH', 'carro', 'buzina', 'Buzina'], ['a2', 'KeyL', 'carro', 'farol', 'Farol'], ['a3', 'KeyC', 'carro moto carona', 'camera', 'Câmera'],
  ['a1', 'ShiftLeft', 'moto', 'grau', 'Grau'], ['a2', 'KeyH', 'moto', 'buzina', 'Buzina'],
  ['g', 'Space', 'voo', 'sobe', 'Sobe'], ['a1', 'KeyQ', 'voo', 'desce', 'Desce'], ['a2', 'KeyC', 'voo', 'camera', 'Câmera'], ['a3', 'KeyZ', 'voo', 'volta', 'Recolher'],
  ['g', 'ShiftLeft', 'agua', 'nada', 'Rápido'], // na água só serve nadar: pular, soco e arma ficam de fora
  ['topo', 'KeyF', 'carro moto carona', 'sai', 'Sair'], ['pausa', 'KeyP', 'pe arma agua carro moto carona voo', 'pausa', 'Pausa'],
];
const botoes = `<svg class="molde" aria-hidden="true">${Object.entries(DESENHOS).map(([n, d]) => `<symbol id="d-${n}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg><div class="b">`
  + BOTOES.map(([lugar, k, q, d, nome]) => `<button class="${lugar}" data-k="${k}" data-q="${q}" aria-label="${nome}"><svg aria-hidden="true"><use href="#d-${d}"/></svg><span>${nome}</span></button>`).join('')
  + '<button id="entra" data-k="KeyF" data-q="pe arma agua"><i></i><b>Entrar</b><small></small></button></div>';
t = t.slice(0, a) + botoes + `<div id="st"><i></i></div><div id="mapat"><button type="button">Ir pra lá</button><button type="button">Fechar</button></div>
<script type="importmap">{"imports":{"../js/pedalada.js":"./pedalada.js"}}</script><script>/* se um dos programas não chegar, ou chegar o de outra versão, nada mais roda: tenta de novo e, se não der, avisa. ponte.js marca VIVA quando todos chegaram */
{let n=0,t=0;try{n=+sessionStorage.ludgero_volta||0}catch{}const f=x=>{if(window.VIVA||t||x.target.tagName&&x.target.tagName!=='SCRIPT')return;t=setTimeout(()=>{if(window.VIVA)return;if(n<3&&navigator.onLine!==false)try{sessionStorage.ludgero_volta=n+1;return location.reload()}catch{}const l=document.getElementById('load');if(l)l.textContent='Não consegui abrir o jogo. Vê a internet e recarrega a página.'},1500*(n+1))};addEventListener('error',f,true)}</script><script type="module" src="~/js/mudanca.js"></script><script type="module" src="ponte.js"></script><script type="module" src="~/js/menu.js"></script>
` + t.slice(b);
t = t.replace(/<script>\/\* o jogo agora[\s\S]*?<\/script>/, '');
t = t.replaceAll('"./', '"../').replaceAll('"~/', '"../').replace('"../pedalada.js"', '"./pedalada.js"');
t = t.replace(/<style>[\s\S]*?<\/style>/, s => s.replace(/(\d)v([hw])\b/g, '$1cq$2')); // com a página girada (tela.js), as medidas são as da caixa do jogo e não as da janela
troca('<link rel="manifest" href="../manifest.webmanifest">', '<link rel="manifest" href="manifest.webmanifest"><script src="tela.js"></script>');
troca('<div id="game"></div>', '<div id="game"><canvas id="tela"></canvas></div>'); troca('</head>', '<link rel="stylesheet" href="../drone.css"><link rel="stylesheet" href="dedo.css"></head>');
troca('<div class="pe"><span class="so-tecla"><kbd>↑', '<div class="pe"><span class="so-barra">Tela cheia: Compartilhar, Adicionar à Tela de Início</span><span class="so-tecla"><kbd>↑');
troca('<label class="row"><span class="titulo">Sensibilidade', '<label class="row"><span class="titulo">Escala de resolução <b id="escn"></b></span><input id="esc" type="range" min="30" max="100" step="1"></label><label class="row"><span class="titulo">Sensibilidade');
// os botões de dedo daqui não são os do jogo antigo
t = t.replace(/<dl class="teclas so-dedo">[\s\S]*?<\/dl>/, '<dl class="teclas so-dedo"><dt><b>Lado esquerdo</b></dt><dd>andar, e até a borda corre; no veículo, vira, acelera pra cima e freia pra baixo</dd><dt><b>Lado direito</b></dt><dd>arrasta pra olhar</dd><dt><b>Soco e Atirar</b></dt><dd>o botão grande; segura e arrasta o dedo pra mirar sem soltar</dd><dt><b>Mira</b></dt><dd>um toque liga, outro desliga</dd><dt><b>Entrar</b></dt><dd>aparece perto de carro, moto e bicicleta; fica vermelho e vira Roubar quando tem gente dentro</dd><dt><b>Na água</b></dt><dd>o direcional nada, e até a borda ou segurando Rápido vai mais depressa</dd><dt><b>Freio</b></dt><dd>freio de mão</dd><dt><b>Grau</b></dt><dd>segura e acelera pra empinar a moto</dd><dt><b>Drone</b></dt><dd>solta o drone; no ar, Sobe e Desce mudam a altura e Recolher chama de volta</dd><dt><b>Mapinha</b></dt><dd>toca pra abrir o mapa e viajar rápido</dd></dl>');
fs.writeFileSync(new URL('blood/index.html', R), t);
