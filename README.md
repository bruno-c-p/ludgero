# Ludgero

<img src="game/img/capa.webp" alt="Capa do Ludgero: um Fusca vermelho na frente da Igreja Matriz" width="720">

**[Jogar no navegador](https://ludgero.bruno-cardozo-pereira.workers.dev)**

Mundo aberto 3D no navegador, feito em cima do mapa real de São Ludgero (SC). Ruas, prédios, rio e relevo vêm de dados reais. É um sandbox livre: anda, dirige, explora e, se quiser, faz entrega de moto para os restaurantes. Tem polícia, trânsito, carros e motos brasileiros, bicicleta e salas para jogar com os amigos. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md) e o padrão de estilo no [PADRAO.md](PADRAO.md).

Projeto de fã, sem ligação com a Rockstar Games, a prefeitura ou qualquer empresa.

## Rodar

Não tem build nem dependência para instalar. Só precisa de um servidor de arquivos:

```sh
cd game
python3 -m http.server 8000
```

Abre http://localhost:8000 no computador, com teclado e mouse ou controle, ou no celular (aí é o endereço do computador na rede, em vez de localhost). Se travar, usa Opções > Leve. `?fps` mostra os quadros por segundo.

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

O GitHub publica o Ludgero automaticamente quando uma mudança em `game/`, `servidor/src/`, `servidor/package*.json` ou `servidor/wrangler.jsonc` entra na `main` e passam as verificações de dados, regras e testes sem navegador. O fluxo publica o commit verificado e confere os arquivos, a sala e a abertura do jogo. Mudanças só nos testes ou na documentação não publicam. Para voltar à versão anterior, reverta a mudança na `main`.

O endereço de teste continua independente. Um PR na `main` troca o hash de 40 caracteres em `servidor/teste-no-ar.txt`. Com `conferir` depois do hash, o fluxo só compara a versão no ar. Cabe no plano gratuito. Quando a cota diária acaba, as salas param até as 21h (meia-noite UTC) e o jogo sozinho continua.

## Controles

| Tecla | Ação |
|---|---|
| W A S D, mouse | andar, dirigir, pilotar, olhar |
| Shift, Espaço | correr, pular, freio de mão |
| F, E | entrar e sair de veículo; falar com as pessoas e usar os comércios (1 a 9 escolhe na lista) |
| Clique, botão direito, Q | soco ou tiro, mirar, trocar de arma |
| H, C, M, P | buzina, câmera, mapa, pausa |

No celular e no tablet os botões aparecem sozinhos, com a tela deitada. `?toque` mostra os botões em qualquer aparelho, até com o mouse. As texturas também ficam comprimidas na placa: `?astc=1` liga isso num computador que tenha o formato, `?astc=0` desliga no celular.

`?medir` passa sozinho por sete cenas e mostra a fluidez num quadro.

| Dedo | Ação |
|---|---|
| Lado esquerdo | andar, até a borda corre; no veículo é o volante |
| Arrastar no lado direito | olhar |
| Entrar, Falar | aparecem perto de veículo e de gente |
| Soco ou Tiro, Mirar, Arma, Pular | segura o Tiro e arrasta pra acertar a mira |
| Acelera, Freio, Freio de mão, Buzina, Sair | dá pra escorregar o dedo entre os pedais |
| Grau | empina moto e bicicleta: escorrega o dedo pra baixo pra equilibrar |
| Mapinha, Câmera, Pausa | no mapa, um dedo arrasta, dois dão zoom, um toque marca e **Ir pra lá** viaja |

No Android o jogo abre em tela cheia ao tocar em Jogar, e passa sozinho para o gráfico Leve se ficar lento, sem mudar a resolução. Se algo sair errado, toca na versão, no canto da capa: aparecem o modelo da placa e o que ela recusou. No iPhone, usa Compartilhar > Adicionar à Tela de Início e abre pelo ícone.

## Código

O jogo é escrito em Blood e compilado para WebAssembly. O código fica em `blood/`, com a explicação de cada arquivo em [blood/README.md](blood/README.md), e a página em `game/blood/`. O endereço principal só leva para lá.

| Pasta | O que tem |
|---|---|
| `blood/` | o jogo |
| `game/blood/` | a página, o `jogo.wasm` pronto e o que liga ele ao navegador |
| `game/js/` | módulos que a página usa: sons, menus, falas, fichas dos veículos (`frota/catalogo.js`) e as opções de quem vem do endereço antigo (`mudanca.js`, `servidor/antigo/`) |
| `game/data`, `arv`, `gente`, `mat`, `ceu`, `voz` | mapa, malhas, pessoas, materiais, céus e falas |
| `servidor/` | salas e publicação |
| `pipeline/` | tudo o que gera os dados |
| `pipeline/gerador/` | o jogo antigo, em three.js, guardado só como ferramenta: não vai para o site. Os programas de `pipeline/blood/` abrem ele num navegador para gravar ruas, chão, árvores, móveis da rua e painéis da Blood |

A última versão com o jogo antigo jogável é o commit `0eb5570`.

O mundo tem 8192 m de oeste a leste e 10240 m de norte a sul, em metros, com a origem na Igreja Matriz: `x` cresce para leste e `z` para sul.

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
| `sul.py` | emenda a faixa ao sul de z = 4228, feita por `build.py` com `MUNDO_Z0=-1148`; depois, `blood/emenda_sul.mjs` junta o chão, os detalhes e o mato |
| `perfil_ruas.py` | alisa o perfil de todas as ruas juntas em `height.bin` e acerta a chegada das pontes; roda depois do `margem.py` |
| `barranco.py` | abranda o barranco da beira das ruas onde ele é bem mais íngreme que o morro medido; roda uma vez, depois do `perfil_ruas.py` |
| `avatares.py` | empacota os avatares e movimentos Rocketbox (MIT) em `game/gente`; precisa dos GLB e de node |
| `atos.py` | passa os movimentos de ação da CMU (BVH) para o esqueleto do jogo e grava em `game/gente/gente.bin`; roda depois de `avatares.py`, e recebe a pasta dos BVH |
| `rosto.py` | acrescenta ao que `avatares.py` gravou as expressões do rosto, onde nasce cabelo e barba e a cor da pele e do cabelo de cada pessoa; roda depois dele e precisa dos `*_facial.fbx` do Rocketbox |
| `vaca.py` | gera a vaca |

## Testes

Os testes de navegador só rodam num Mac: pintam na placa de vídeo, pelo Metal. Precisam de `npm install -g playwright` e do Chromium dele.

```sh
node tests/roda.mjs               # todos juntos, com um resultado só no fim
```

Ele liga o servidor da sala, roda ao mesmo tempo o que couber no processador e na memória e não repete o que já passou com os mesmos arquivos, o mesmo Node, o mesmo Playwright e a mesma versão do sistema. Antes do primeiro teste de navegador, confere numa página vazia se o Chromium pinta pelo Metal. Se ele caiu para o SwiftShader, que pinta no processador, a rodada para ali. Cada teste que passa é anotado na hora, em `~/.cache/ludgero-testes` ou na pasta de `LUDGERO_TESTES`, então uma rodada interrompida continua de onde parou. Com mudança fora do commit, nada é aproveitado nem anotado. A abertura completa, que segura um arquivo por vez e leva muito mais que o resto, só entra quando muda o código que baixa ou abre arquivos, a lista deles, o Node, o Playwright ou o sistema. As opções:

```text
Uso: node tests/roda.mjs [parte do nome dos testes; sem nada, todos] [--tudo] [--de-novo] [--lista]
  --tudo     faz a abertura completa mesmo sem mudança no carregamento
  --de-novo  repete até o que já passou com estes mesmos arquivos
  --lista    só mostra o que rodaria
```

Para rodar um só:

```sh
node tests/blood/horas.mjs        # horas de jogo em segundos: acusa conta que estoura com o tempo
node tests/blood/abertura.mjs     # segura um arquivo de cada vez na abertura
node tests/blood/roubo.mjs        # roubar carro
node tests/blood/tiro.mjs         # tiro em quem dirige cada modelo, carro que para, queima e explode; tiro_sala.mjs é o mesmo com dois jogadores
node tests/blood/bebida.mjs       # comprar bebida e ficar bêbado, no teclado e no dedo, e chegar a pé em todo comércio
node tests/blood/buzina.mjs       # buzina de cada tipo de veículo: notas, começo e fim com a tecla, volume e ?mudo
node tests/blood/android.mjs      # abre como num Android de placa limitada, e compara com o celular comum
node tests/blood/arvores.mjs      # a malha leve do celular não pode tirar árvore, arbusto nem peça de perto
node tests/blood/trajes.mjs       # carro inteiro, batido e completo: os três programas pintam igual ao programa único de antes
node tests/blood/pausa.mjs        # pausado o jogo para de pintar, volta quando precisa, e na sala nunca para
node tests/blood/benchmark.mjs    # o botão Benchmark de Opções, do começo ao fim, num celular simulado
node tests/blood/academia.mjs     # dois jogadores: um treina e o outro vê o músculo (com `npm run dev` em servidor/)
node tests/blood/destroi.mjs      # carro amassa, quem dirige voa e a sala vê igual (com `npm run dev` em servidor/)
node tests/blood/roubo_sala.mjs   # dois jogadores roubam o mesmo carro (com `npm run dev` em servidor/)
node tests/blood/codigo_sala.mjs  # um cria a sala, o outro entra digitando o código; código errado, sala cheia, versão antiga e teclado do celular (com `npm run dev` em servidor/)
node tests/blood/coleta.mjs       # telemetria ligada para todos: aviso da primeira visita, desligar em Opções e convite que não leva a escolha
node tests/blood/telemetria.mjs --jogo   # telemetria do começo ao fim: abas que caem, sem internet, e no jogo nada com a coleta desligada (com `npm ci` em servidor/)
node --test tests/roda.teste.mjs  # o próprio roda.mjs: o que ele repete, o que aproveita e o que esquece (sem navegador)
node --test tests/quadros/teste.mjs   # as contas e as recusas da comparação de quadros (sem navegador)
node tests/regras.mjs             # recusa leitura nova de m.altura/m.chao em quem move coisa e pow(1.-max( nos programas de cor; aceita um commit
cd servidor && npm test           # regras da sala; npm run telemetria:teste testa o servidor da telemetria
```

O GitHub roda em cada PR os três que não pedem navegador nem sala: executor, comparação de quadros e telemetria no servidor (`.github/workflows/testes.yml`). Os de navegador ficam para o Mac.

Para comparar a fluidez de dois commits na placa de vídeo do computador, com cenas fixas e repetições alternadas (o que mede e os limites estão em [tests/quadros](tests/quadros/README.md)):

```sh
node tests/quadros/quadros.mjs mede --commits=main,HEAD
```

`tests/propriedades/` tem os defeitos consertados que viraram propriedade: a regra é conferida em casos sorteados, com o jogo.wasm rodando no node, sem navegador nem placa. Só precisa de node 22.15 ou mais novo:

```sh
node --test tests/propriedades/*.test.mjs
SEMENTE=7920 node --test tests/propriedades/mundo.test.mjs                 # repete o caso que falhou
LUDGERO_REV=3db907d9^ node --test tests/propriedades/arquivos.test.mjs     # com os arquivos de antes do conserto: tem que falhar
```

`VEZES=<n>` multiplica os casos. `LUDGERO_WASM=<arquivo>` usa outro `jogo.wasm`, para conferir com um defeito posto de volta à mão. `PONTE=hoje`, junto com `LUDGERO_REV`, entrega os arquivos do jogo pela regra de hoje: sem isso, commit de antes do `9c194c7c` para em todo lugar, e a falha não é a que se procura.

O GitHub roda todos em cada PR, em três partes ao mesmo tempo (`.github/workflows/propriedades.yml`). Teste que falha não é repetido: um caso que oscila deixa o PR vermelho.

`tests/propriedades/defeitos.tsv` diz, conserto por conserto, qual propriedade o cobre, o que falta ou por que não dá.

## O que ainda não é fiel

- Uns 30 prédios em volta da praça e na Tombrock foram feitos pelas imagens de rua. As outras fachadas são inventadas: só a planta e a posição são reais.
- O Morro da Cruz e o pórtico estão em posição aproximada.
- A fluidez ainda não foi medida numa placa de vídeo real.

## Licença

Copyright (C) 2026 Bruno Cardozo. Vale só para o que foi feito para este projeto:

- **Código:** [GNU AGPL, versão 3](LICENSE). Dá para usar, mudar e vender, mas quem distribui ou põe no ar uma versão mudada tem de oferecer o código dela, com a mesma licença.
- **Modelos 3D, imagens, falas, sons e músicas:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br). Pede crédito e a mesma licença no que for derivado.

O resto continua com a licença de origem:

- **Mapa** (`game/data`, os pedaços dele em `game/blood` e os arquivos do Overture em `pipeline/raw`): o que vem do OpenStreetMap e do Overture segue a [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Exceções: `poi.json.gz` (Overture Places, [licenças por fonte](https://docs.overturemaps.org/attribution/)) e `cover.json.gz` (© ESA WorldCover 2020, com dados modificados do Copernicus Sentinel de 2020, CC BY 4.0).
- **Pessoas, movimentos, materiais, céus, fontes e bibliotecas:** as licenças listadas abaixo, em `game/mat/LICENCAS.csv` e em `game/fonts`, e os textos ao lado dos arquivos (three.js, meshoptimizer, Blood e Rocketbox).

Nada aqui dá direito sobre marcas, nomes de lojas ou o brasão da cidade.

## Créditos e licenças dos dados

- Ruas, prédios e rio: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) e [Overture Maps Foundation](https://overturemaps.org), com contornos de prédios de Google e Microsoft.
- Imagem do solo: contém dados modificados do Copernicus Sentinel-2 (2025 e 2026).
- Relevo: SRTM (NASA/USGS), via Terrain Tiles.
- Relevo do centro e dos morros, e cor, forma e altura de casas sem ficha: Governo de Santa Catarina, SDE/SIGSC, levantamento de 2010 a 2012.
- Altura de outras casas sem ficha: [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com valores ajustados.
- Pessoas e movimentos: Microsoft Rocketbox, MIT.
- Socos, pulos, freada, levantar do chão e nado: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), uso livre, na conversão para BVH de Bruce Hahne.
- Materiais, céus e alguns objetos: ambientCG e Poly Haven, CC0. Lista completa em `game/mat/LICENCAS.csv`.
- three.js: licença MIT.

O Fusca, o Gol, o Focus, o Sandero, o Opala, a Hilux, o Peugeot 307, o Onix, o Chevette, o Monza, o Kadett, o Corsa, o Omega, o Uno, o Palio, a Strada, o Gol quadrado, o Del Rey, o Corcel, o Escort, o Celta, o Astra, o Vectra, a D-20, a S10, o Fiat 147, o Tempra, o Voyage, a Parati, a Saveiro, o Santana, o Passat, a Kombi, o Fiesta, a EcoSport, o Civic, o Corolla, o HB20, o C3, os vinte caminhões (Mercedes-Benz, Volkswagen, Ford, Volvo, Scania, Iveco, DAF e Hyundai), a XRE, a Biz, a Titan, a CG 160, a Bros, a YBR, a Twister, a Lander, a Hornet, a CB 400, a RD 350, a bicicleta motorizada, a motinha elétrica, a igreja, a praça, as fachadas, os sons e as músicas são feitos para este jogo. Os créditos precisam continuar visíveis no jogo.
