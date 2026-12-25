// A página da versão em Blood sai da página do jogo: node pipeline/blood/pagina.mjs. Capa, pausa, opções, controles, créditos e tudo o que aparece por cima
// da imagem são os mesmos elementos com o mesmo estilo; só mudam os caminhos, onde se desenha e quem liga os botões (game/blood/comando.js e painel.js).
import fs from 'fs';
const R = new URL('../../game/', import.meta.url), le = f => fs.readFileSync(new URL(f, R), 'utf8'); let t = le('index.html');
const troca = (de, por) => { const n = t.split(de).length - 1; if (n !== 1) throw Error(`${n} vezes na página: ${de}`); t = t.replace(de, () => por); };
const a = t.indexOf('<script type="importmap">'), b = t.lastIndexOf('</body>'); if (a < 0 || b < a) throw Error('a página do jogo mudou: não achei os scripts');
t = t.slice(0, a) + `<div class="b"><button data-k="KeyH" data-q="carro moto">Buzina</button><button data-k="Space" data-q="carro moto">Freio</button><button data-k="ShiftLeft" data-q="moto">Grau</button><button data-k="KeyZ" data-q="pe voo">Drone</button><button data-k="KeyQ" data-q="pe arma">Arma</button><button data-k="Mira" data-q="arma">Mira</button><button data-k="Fogo" data-q="pe">Soco</button><button data-k="Fogo" data-q="arma">Atira</button><button data-k="Space" data-q="pe arma">Pula</button><button data-k="KeyE" data-q="pe arma">Falar</button><button data-k="KeyC" data-q="voo carro moto carona">Câmera</button><button data-k="KeyQ" data-q="voo">Desce</button><button data-k="Space" data-q="voo">Sobe</button><button data-k="KeyF" data-q="pe arma" id="entra">Entrar</button><button data-k="KeyF" data-q="carro moto carona">Sair</button><button data-k="KeyP" data-q="pe arma carro moto carona voo">Pausa</button></div><div id="st"><i></i></div>
<script type="importmap">{"imports":{"../js/pedalada.js":"./pedalada.js"}}</script><script type="module" src="~/js/mudanca.js"></script><script type="module" src="ponte.js"></script><script type="module" src="~/js/menu.js"></script>
` + t.slice(b);
t = t.replaceAll('"./', '"../').replaceAll('"~/', '"../').replace('"../pedalada.js"', '"./pedalada.js"');
troca('<div id="game"></div>', '<div id="game"><canvas id="tela"></canvas></div>'); troca('</head>', '<link rel="stylesheet" href="../drone.css"><link rel="stylesheet" href="dedo.css"></head>');
fs.writeFileSync(new URL('blood/index.html', R), t);
