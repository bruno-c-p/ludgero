# Ludgero

<img src="game/img/capa.webp" alt="Capa do Ludgero: um Fusca vermelho na frente da Igreja Matriz" width="720">

**[Jogar no navegador](https://gta-sao-ludgero.bruno-cardozo-pereira.workers.dev)**

Mundo aberto 3D no navegador, feito em cima do mapa real de São Ludgero (SC). Ruas, prédios, rio e relevo vêm de dados reais. É um sandbox livre: anda, dirige e explora. Tem polícia, trânsito, carros e motos brasileiros, bicicleta e salas para jogar com os amigos. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md) e o padrão de estilo no [PADRAO.md](PADRAO.md).

Projeto de fã, sem ligação com a Rockstar Games, a prefeitura ou qualquer empresa.

## Rodar

Não tem build nem dependência para instalar. Só precisa de um servidor de arquivos:

```sh
cd game
python3 -m http.server 8000
```

Abre http://localhost:8000 no computador, com teclado e mouse ou controle, ou no celular (aí é o endereço do computador na rede, em vez de localhost). Se travar, usa Opções > Leve, ou `?q=0` no endereço. `?fps=1` mostra os quadros por segundo.

## Versão em Blood

Em `/blood/` fica uma versão experimental escrita em [Blood](https://blood-lang.org/) e compilada para WebAssembly. O código, o que falta e como compilar estão em [blood/README.md](blood/README.md).

## Jogar com amigos

Na versão publicada, o menu tem a aba **Com amigos**: escolhe apelido e pessoa, cria a sala e manda o link. Cabem 6 por sala. Todos se veem a pé, e em qualquer veículo; dá para pegar carona (F no carro do amigo) e a hora e o clima são os mesmos. Na sala, abrir o menu de pausa não para o mundo. Trânsito, carros parados, pedestres, vacas e polícia são os mesmos para todos; a polícia só persegue quem aprontou.

O servidor fica em `servidor/`: um Worker da Cloudflare que serve a pasta `game/` e um Durable Object por sala. Para rodar no computador, com node 22:

```sh
cd servidor
npm install
npm run dev      # jogo e salas em http://localhost:8787
npm test         # testa as regras da sala
npm run deploy   # publica na sua conta (npx wrangler login antes)
```

Para publicar sozinho a cada mudança no `main`: no painel da Cloudflare, Workers & Pages, importa este repositório, com `servidor` como diretório raiz e `npx wrangler deploy` como comando de deploy. Cabe no plano gratuito. Quando a cota diária acaba, as salas param até as 21h (meia-noite UTC) e o jogo sozinho continua.

## Controles

| Tecla | Ação |
|---|---|
| W A S D, mouse | andar, dirigir, pilotar, olhar |
| Shift, Espaço | correr, pular, freio de mão |
| F, E | entrar e sair de veículo, falar com as pessoas |
| Clique, botão direito, Q | soco ou tiro, mirar, trocar de arma |
| H, C, M, P | buzina, câmera, mapa, pausa |

No celular e no tablet os botões aparecem sozinhos, com a tela deitada. `?toque` mostra os botões em qualquer aparelho, até com o mouse. As texturas também ficam comprimidas na placa: `?astc=1` liga isso num computador que tenha o formato, `?astc=0` desliga no celular.

`?teste` carrega o jogo, passa sozinho por cinco lugares e mostra um quadro com quadros por segundo e tempo de abertura. Se o navegador fechar a página no meio, ao voltar o quadro diz em que etapa foi.

| Dedo | Ação |
|---|---|
| Lado esquerdo | andar, até a borda corre; no veículo é o volante |
| Arrastar no lado direito | olhar |
| Entrar, Falar | aparecem perto de veículo e de gente |
| Soco ou Tiro, Mirar, Arma, Pular | segura o Tiro e arrasta pra acertar a mira |
| Acelera, Freio, Freio de mão, Buzina, Sair | dá pra escorregar o dedo entre os pedais |
| Grau | empina moto e bicicleta: escorrega o dedo pra baixo pra equilibrar |
| Mapinha, Câmera, Pausa | no mapa, um dedo arrasta, dois dão zoom, um toque marca e **Ir pra lá** viaja |

No Android o jogo abre em tela cheia ao tocar em Jogar. No iPhone, usa Compartilhar > Adicionar à Tela de Início e abre pelo ícone.

## Código

`game/js/`, em módulos ES com three.js 0.187 (em `game/vendor/`):

| Arquivo | O que faz |
|---|---|
| `main.js` | início, teclado e controle, câmera, laço do jogo, códigos, progresso salvo |
| `core.js` | materiais, utilidades, leitura dos dados |
| `world.js` | terreno, ruas, rio, colisão |
| `beira.js` | rio: água com reflexo das margens, bambuzal e mato do barranco, lado da Henrique Hobold sem calçada |
| `piso.js` | asfalto, lajota, calçada de cada dono, meio-fio, rampas, bueiros e pintura |
| `pista.js` | relevo da pista: curva lisa por cima do terreno, caimento, remendo, buraco, e a malha fina da rua de perto |
| `mobiliario.js` | placas, lixeiras, cestos, pontos de ônibus, bancos, padrões de luz e enfeite dos postes |
| `buildings.js`, `landmarks.js` | prédios comuns; igreja, pórtico, Morro da Cruz e outros pontos |
| `noite.js` | luz dos postes e faróis, clarão das lâmpadas, vista que se acostuma ao escuro |
| `veg.js`, `sky.js`, `post.js`, `fx.js` | vegetação, céu e hora do dia, pós-processamento, partículas e chuva |
| `cabine.js` | câmera de dentro: cabeça, painel com ponteiros, retrovisores, gotas no vidro; capacete em duas rodas |
| `corpo.js` | corpo de quem anda: bate e pisa na malha desenhada; também a vista livre da câmera |
| `chars.js`, `player.js` | corpos e animação; jogador |
| `passo.js` | peso do corpo: disparada, pulo, pés presos no chão, arrancada, freada e curva |
| `golpe.js` | poses em quadros-chave: cair, levantar, nadar e brigar |
| `ginga.js` | quadril contra ombro, peso trocando de perna, respiração, olhar e mãos soltas por cima do andar, do parado e da corrida |
| `equilibrio.js` | moto e bicicleta: do pedido de curva até a inclinação, o giro e o guidão; suspensão; moto parada e no ar |
| `montaria.js` | moto e bicicleta: mãos no guidão, pés, corpo na curva, subir, descer e carona |
| `pedalada.js` | bicicleta motorizada: pedal, motor que pega no embalo, giro e fumaça |
| `cars.js`, `veh.js` | modelos dos veículos; veículo: motor, suspensão, danos |
| `fisica.js` | pneu, piso, tração, freio de mão e batida de veículo contra parede, objeto e outro veículo |
| `solto.js` | cone, lixeira, cesto e placa que voam quando levam batida |
| `life.js`, `nav.js` | pedestres, trânsito, polícia e vacas; rotas |
| `mundo.js` | veículos que ficam sempre à mão e marcas do mapa |
| `centro.js`, `praca.js`, `fachada.js` | prédios do centro feitos um a um; praça; portas, vitrines, muros e letreiros |
| `sombra.js`, `veg_*.js`, `versao.js` | sombras em cascata; partes da vegetação; número da versão |
| `rede.js`, `vivos.js`, `remoto.js` | multiplayer: jogadores e veículos deles; trânsito, pedestres e vacas em comum; suavização do que chega |
| `mudanca.js` | traz as opções e o apelido de quem vem do endereço antigo (`servidor/antigo/`) |
| `sala.js`, `../sala.css` | aba "Com amigos" e lista da sala |
| `astc.js` | comprime as texturas em ASTC 4x4 na própria placa, logo depois de cada uma subir; só em tela de toque ou com `?astc=1` |
| `toque.js`, `../toque.css` | controles de toque, mapa com o dedo, tela cheia e HUD de celular; só baixam em tela de toque ou com `?toque` |
| `../manifest.webmanifest`, `../img/icone-*.png` | instalar na tela de início do celular |
| `ui.js`, `audio.js` | HUD, minimapa e mapa; sons |
| `efeitos.js`, `tempo.js` | sombra de contato, reflexo na tela dentro do material, luz no ar, borrão de movimento e vista que se adapta (`?sem=contato,reflexo,ar,borrao,olho` desliga; `parados` desliga a fila de carros iguais de `frota/parados.js`); junção de quadros (`?junta=0` desliga) |
| `ritmo.js` | ajusta a resolução para buscar 60 quadros por segundo |
| `tempo.js` | com `?junta`: desloca a câmera uma fração de ponto por quadro e diz de onde cada coisa veio, para `post.js` juntar os quadros |
| `medir.js` | medidor de fluidez, só baixado com `?medir` |
| `webgpu/` | desenho pelo WebGPU, padrão no Chrome do Mac com placa da Apple e 8 GB ou mais; `?gpu` liga nos outros e `?gl` força o WebGL: `gl.js` recebe os comandos WebGL do three.js e `traduz.js` converte os programas da placa |
| `menu.js`, `../menu.css` | carregamento, menu principal, pausa e abas: aparência, teclado e controle |
| `../../pipeline/marca/` | a marca: letreiro, fonte dos menus, ícones e a montagem da capa |

O mundo é um quadrado de 8192 m, em metros, com a origem na Igreja Matriz: `x` cresce para leste e `z` para sul.

## Refazer o mapa

`game/data/` já vem pronto. Para gerar de novo, em Python 3:

```sh
pip install -r pipeline/requirements.txt
pipeline/gerar.sh        # usa o mapa guardado em pipeline/raw
pipeline/gerar.sh mapa   # baixa antes o mapa atual (release em OVERTURE=AAAA-MM-DD.N)
```

O relevo e o satélite são baixados na primeira vez. As releases antigas do Overture saem do ar, por isso o mapa usado está guardado em `pipeline/raw/`.

| Arquivo | O que faz |
|---|---|
| `q.py`, `sat.py`, `dem.py` | baixa o mapa; baixa o satélite; lê o relevo |
| `build.py` | gera terreno, ruas, prédios e textura do solo |
| `margem.py` | leito, barranco, nível e linha d'água do rio, por cima do que `build.py` gravou |
| `perfil_ruas.py` | alisa o perfil de todas as ruas juntas em `height.bin` e acerta a chegada das pontes; roda depois do `margem.py` |
| `barranco.py` | abranda o barranco da beira das ruas onde ele é bem mais íngreme que o morro medido; roda uma vez, depois do `perfil_ruas.py` |
| `avatares.py` | empacota os avatares e movimentos Rocketbox (MIT) em `game/gente`; precisa dos GLB e de node |
| `rosto.py` | acrescenta ao que `avatares.py` gravou as expressões do rosto, onde nasce cabelo e barba e a cor da pele e do cabelo de cada pessoa; roda depois dele e precisa dos `*_facial.fbx` do Rocketbox |
| `vaca.py` | gera a vaca |

## Testes

Um robô roda o jogo no Chrome sem janela e tira fotos. Precisa de `pip install playwright` e `playwright install chromium` (ou `CHROME=/caminho/do/chrome`).

```sh
tests/foto.sh tests/cenarios/vista-centro.js centro.jpg
python3 tests/live.py 1   # laço real, qualidade 0, 1 ou 2
```

Para medir a fluidez numa placa de vídeo real, abre o jogo com `?medir&q=1` (ou 0 e 2): ele passa sozinho pelas mesmas câmeras, parado, andando e dirigindo, com a resolução fixa, e mostra quanto custa cada parte do quadro. `&cena=noite` mede só essas cenas e `&rapido` pula as partes. `corrido` é o tempo por quadro com processador e placa trabalhando juntos, como no jogo. Ele mede o WebGL; com `&gpu` mede o desenho pelo WebGPU, e com `&gpu=tempos` mostra também quanto a placa leva em cada passe. Em navegador sem placa, `?gpu=fora` desenha sem mostrar na tela, para teste.

Quem mexe em material ou programa roda `node tests/webgpu.mjs`: ele abre o jogo em cada qualidade, no computador e como celular, e passa todos os programas pelo tradutor e pelo validador do WebGPU, sem precisar de placa. Um só que não passe derruba o jogo no Chrome do Mac. `node tests/webgpu.mjs q=1` confere só o Médio, em um minuto.

O robô de colisão solta o jogador em volta da Matriz e nos telhados, anda, corre, pula e cai, e compara cada passo com a malha desenhada. `dentro`, `afunda`, `preso` e `carro` têm que dar 0.

```sh
tests/robo.sh "1 2 3"                                    # entorno da praça, três sorteios
tests/robo.sh 1 "partidas:400,cx:14,cz:-3,raio:30"       # só a igreja
tests/robo.sh 1 "" tests/cenarios/corpo-camera.js        # e também câmera, pedestres e carros
tests/robo.sh 1 "partidas:1" tests/cenarios/queda.js      # joga gente no chão, na escada e na parede
```

No robô das quedas, `atravessa` (o corpo passou por uma parede), `estica` (uma junta abriu) e `invalido` têm que dar 0.

`pancada.js` dá soco, tiro e explosão em quem passeia, pedala, anda na calçada ou está parado, e passa de bicicleta por cima de quem caiu. Roda em um minuto, e tudo depois de `levou` e `passou` tem que dar 0.

```sh
python3 tests/play.py /tmp/f tests/cenarios/pancada.js 320 200
```

A pista de testes mede arrancada, freada, curva, freio de mão, batidas, rampa e meio-fio. `dois.py` abre dois jogadores na mesma sala, com demora de internet, e compara onde cada carro está nas duas telas (precisa de `npm install` em `servidor/`).

```sh
python3 tests/play.py /tmp/f tests/cenarios/fisica.js 320 200     # números da pista
python3 tests/play.py /tmp/f tests/cenarios/carros.js 320 200     # todos os veículos no mesmo percurso
python3 tests/play.py /tmp/f tests/cenarios/transito.js 320 200   # 100 s de trânsito: batidas, parados, fora da rua
python3 tests/dois.py 40                                          # dois jogadores, 40 ms de ida
```

## O que ainda não é fiel

- Uns 30 prédios em volta da praça e na Tombrock foram feitos pelas imagens de rua. As outras fachadas são inventadas: só a planta e a posição são reais.
- O Morro da Cruz e o pórtico estão em posição aproximada.
- A fluidez ainda não foi medida numa placa de vídeo real.

## Créditos e licenças dos dados

- Ruas, prédios e rio: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) e [Overture Maps Foundation](https://overturemaps.org), com contornos de prédios de Google e Microsoft.
- Imagem do solo: contém dados modificados do Copernicus Sentinel-2.
- Relevo: SRTM (NASA/USGS), via Terrain Tiles.
- Relevo do centro e dos morros, e cor, forma e altura de casas sem ficha: Governo de Santa Catarina, SDE/SIGSC, levantamento de 2010 a 2012.
- Altura de outras casas sem ficha: [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com valores ajustados.
- Pessoas e movimentos: Microsoft Rocketbox, MIT.
- Materiais, céus e alguns objetos: ambientCG e Poly Haven, CC0. Lista completa em `game/mat/LICENCAS.csv`.
- three.js: licença MIT.
- naga (`game/js/webgpu/naga*`), do projeto wgpu: licença MIT ou Apache 2.0.

O Fusca, o Gol, o Focus, o Sandero, o Opala, a Hilux, o Peugeot 307, o Onix, o Chevette, o Monza, o Kadett, o Corsa, o Omega, o Uno, o Palio, a Strada, o Gol quadrado, o Del Rey, o Corcel, o Escort, o Celta, o Astra, o Vectra, a D-20, a S10, o Fiat 147, o Tempra, o Voyage, a Parati, a Saveiro, o Santana, o Passat, a Kombi, o Fiesta, a EcoSport, o Civic, o Corolla, o HB20, o C3, a XRE, a Biz, a Titan, a CG 160, a Bros, a YBR, a Twister, a Lander, a Hornet, a CB 400, a RD 350, a bicicleta motorizada, a motinha elétrica, a igreja, a praça, as fachadas, os sons e as músicas são feitos para este jogo. Os créditos precisam continuar visíveis no jogo.
