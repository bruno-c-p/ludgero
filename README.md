# GTA São Ludgero

Mundo aberto 3D no navegador, feito em cima do mapa real de São Ludgero (SC). Ruas, prédios, rio e relevo vêm de dados reais. Tem 7 missões, 20 cucas escondidas, polícia, trânsito, barco, moto, helicóptero e parapente.

Projeto de fã, sem ligação com a Rockstar Games, a prefeitura ou qualquer empresa.

## Rodar

Não tem build nem dependência para instalar. Só precisa de um servidor de arquivos:

```sh
cd game
python3 -m http.server 8000
```

Abre http://localhost:8000 no computador, com teclado e mouse ou controle. Se travar, usa Opções > Leve, ou `?q=0` no endereço. `?fps=1` mostra os quadros por segundo.

## Controles

| Tecla | Ação |
|---|---|
| W A S D, mouse | andar, dirigir, pilotar, olhar |
| Shift, Espaço | correr, pular, freio de mão, subir e descer no helicóptero |
| F, E | entrar e sair de veículo, falar e pegar missão |
| Clique, botão direito, Q | soco ou tiro, mirar, trocar de arma |
| R, H, C, M, P | rádio, buzina, câmera, mapa, pausa |

## Código

`game/js/`, em módulos ES com three.js 0.187 (em `game/vendor/`):

| Arquivo | O que faz |
|---|---|
| `main.js` | início, teclado e controle, câmera, laço do jogo, códigos, progresso salvo |
| `core.js` | materiais, utilidades, leitura dos dados |
| `world.js` | terreno, ruas, rio, colisão |
| `piso.js` | asfalto, lajota, calçada de cada dono, meio-fio, rampas, bueiros e pintura |
| `mobiliario.js` | placas, lixeiras, cestos, pontos de ônibus, bancos, padrões de luz e enfeite dos postes |
| `buildings.js`, `landmarks.js` | prédios comuns; igreja, pórtico, Morro da Cruz e outros pontos |
| `veg.js`, `sky.js`, `post.js`, `fx.js` | vegetação, céu e hora do dia, pós-processamento, partículas e chuva |
| `chars.js`, `player.js` | corpos e animação; jogador |
| `cars.js`, `veh.js` | modelos dos veículos; física |
| `life.js`, `nav.js` | pedestres, trânsito, polícia e vacas; rotas |
| `miss.js` | missões e cucas |
| `ui.js`, `audio.js` | HUD, minimapa e mapa; sons e rádio |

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
| `body.py` | gera os corpos das pessoas e da vaca |
| `pack.py` | converte os `.bin` para o `.json` em base64 que o jogo lê |

## Testes

Um robô joga as missões no Chrome sem janela e tira fotos. Precisa de `pip install playwright` e `playwright install chromium` (ou `CHROME=/caminho/do/chrome`).

```sh
mkdir -p fotos
python3 tests/play.py fotos/cuca_ tests/cenarios/missao-cuca.js
python3 tests/live.py 1   # laço real, qualidade 0, 1 ou 2
```

## O que ainda não é fiel

- As fachadas das casas e prédios comuns são inventadas. Só a planta e a posição são reais.
- O Morro da Cruz e o pórtico estão em posição aproximada.
- A fluidez ainda não foi medida numa placa de vídeo real.

## Créditos e licenças dos dados

- Ruas, prédios e rio: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) e [Overture Maps Foundation](https://overturemaps.org), com contornos de prédios de Google e Microsoft.
- Imagem do solo: contém dados modificados do Copernicus Sentinel-2.
- Relevo: SRTM (NASA/USGS), via Terrain Tiles.
- three.js: licença MIT.

Modelos, texturas, sons e músicas são gerados por código. Os créditos precisam continuar visíveis no jogo.
