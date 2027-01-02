# Ludgero

<img src="game/img/capa.webp" alt="Ludgero cover: a red Fusca in front of the Igreja Matriz" width="720">

**[Play in the browser](https://ludgero.bruno-cardozo-pereira.workers.dev)**

A 3D open world in the browser, built on the real map of São Ludgero (Santa Catarina, Brazil). Streets, buildings, river and terrain come from real data. It is a free sandbox: walk, drive, explore and, if you like, deliver food by motorcycle, haul freight, drive a taxi or run the tow truck. It has police, traffic, Brazilian cars and motorcycles, bicycles, and rooms for playing with friends. [CHANGELOG.md](CHANGELOG.md) lists what changed in each version, in Portuguese, for players. [PADRAO.md](PADRAO.md) holds the style conventions, and [CONTRIBUTING.md](CONTRIBUTING.md) the language policy and the glossary. [docs/code-notes.md](docs/code-notes.md) has the constraints that the code cannot state, and [docs/scripts.md](docs/scripts.md) the options of the scripts.

The game is played in Brazilian Portuguese. This documentation quotes menu labels as they appear on screen.

Fan project, not affiliated with Rockstar Games, the city government or any company.

## Running

Build the game with Blood 0.0.28, LLVM 20 and Node 22 ([what to install](blood/README.md#building)), then serve the folder:

```sh
pipeline/blood/compila.sh
cd game
python3 -m http.server 8000
```

Open http://localhost:8000 on a computer, with keyboard and mouse or a gamepad, or on a phone (use the computer's network address instead of localhost). If it stutters, choose Opções > Leve (Options > Light). `?fps` shows the frame rate.

## Playing with friends

In the published version, the menu has a **Com amigos** (With friends) tab: pick a nickname and a character, create a room and send the link, or join one of the open rooms. A room holds 32 players. Everyone sees everyone else on foot and in any vehicle, you can ride along (F at a friend's car), and time and weather are shared. In a room, opening the pause menu does not stop the world. Traffic, parked cars, pedestrians, cows and police are the same for everyone, and the police only chase whoever caused trouble.

The server lives in `servidor/`: a Cloudflare Worker that serves the `game/` folder, plus one Durable Object per room. To run it locally with Node 22:

```sh
cd servidor
npm install
../pipeline/blood/compila.sh   # builds the game, needed again after a change
npm run dev      # game and rooms at http://localhost:8787
npm test         # tests the room rules
npm run deploy   # publishes to your account (run npx wrangler login first)
```

GitHub publishes Ludgero automatically when a change to anything in `servidor/published.txt` lands on `main` and the data, rules, Blood and browserless test checks pass. The workflow builds `jogo.wasm` from that commit, publishes it, then checks the files, a room and the game's startup. Changes to tests or documentation alone do not publish. To go back to the previous version, revert the change on `main`.

The test address is still independent. A PR to `main` changes the 40-character hash in `servidor/teste-no-ar.txt`. With `conferir` after the hash, the workflow only compares the live version. This fits the free plan. When the daily quota runs out, rooms stop until 21:00 in Brazil (midnight UTC) and single-player keeps working.

## Controls

| Key | Action |
|---|---|
| W A S D, mouse | walk, drive, fly, look |
| Shift, Space | run, jump, handbrake |
| F, E | enter and leave a vehicle; talk to people and use shops (1 to 9 picks from the list) |
| Click, right button, Q | punch or shoot, aim, switch weapon |
| H, C, M, P | horn, camera, map, pause |

On phones and tablets the buttons appear by themselves, with the screen in landscape. `?toque` shows the buttons on any device, even with a mouse. Textures also stay compressed on the GPU: `?astc=1` turns that on for a computer that supports the format, and `?astc=0` turns it off on a phone.

`?medir` runs through seven scenes by itself and shows the smoothness results in a panel.

| Touch | Action |
|---|---|
| Left side | walk, or run at the edge; in a vehicle it is the steering wheel |
| Drag on the right side | look |
| Entrar (Enter), Falar (Talk) | appear near vehicles and people |
| Soco (Punch) or Tiro (Shoot), Mirar (Aim), Arma (Weapon), Pular (Jump) | hold Tiro and drag to adjust your aim |
| Acelera (Gas), Freio (Brake), Freio de mão (Handbrake), Buzina (Horn), Sair (Leave) | you can slide your finger between the pedals |
| Grau (Wheelie) | wheelies motorcycles and bicycles: slide your finger down to balance |
| Minimap, Câmera (Camera), Pausa (Pause) | on the map, one finger drags, two zoom, a tap sets a marker and **Ir pra lá** (Go there) travels to it |

On Android the game goes full screen when you tap Jogar (Play). On any device, when the game gets slow it simplifies the picture by itself, one step at a time, never above what was chosen in the options, and comes back when there is room; Opções > Qualidade automática (Options > Automatic quality) turns that off. If something goes wrong, tap the version number in the corner of the cover: it shows the GPU model and what it rejected. On iPhone, use Compartilhar > Adicionar à Tela de Início (Share > Add to Home Screen) and open the game from its icon.

## Code

The game is written in Blood and compiled to WebAssembly. The code is in `blood/`, with each file explained in [blood/README.md](blood/README.md), and the page is in `game/blood/`. The main address shows the site that introduces the game, and sends room invites straight to it ([how the site is built](blood/README.md#the-site)).

| Folder | Contents |
|---|---|
| `blood/` | the game, and the program that writes the site (`blood/site`) |
| `game/index.html`, `game/site/` | the site, written by `blood/site`. Do not edit them by hand |
| `game/blood/` | the page and what connects `jogo.wasm` to the browser. `pipeline/blood/compila.sh` builds `jogo.wasm` here |
| `game/js/` | modules the page uses: sounds, menus, dialogue, vehicle specs (`frota/catalogo.js`) and the saved options of players coming from the old address (`mudanca.js`, `servidor/antigo/`) |
| `game/data`, `arv`, `gente`, `mat`, `ceu`, `voz` | map, meshes, people, materials, skies and voice lines |
| `servidor/` | rooms and publishing |
| `pipeline/` | everything that generates the data |
| `pipeline/gerador/` | the old three.js game, kept only as a tool: it does not go to the site. The programs in `pipeline/blood/` open it in a browser to record streets, ground, trees, street furniture and dashboards for the Blood version. It loads one 8192 m square at a time, so set `MAP_WINDOW=north` or `MAP_WINDOW=south` |

The last version where the old game is playable is commit `0eb5570`.

The world is 8192 m from west to east and 12288 m from north to south, in meters, with the origin at the Igreja Matriz: `x` grows to the east and `z` to the south.

## Rebuilding the map

`game/data/` comes ready to use. To generate it again, with Python 3:

```sh
pip install -r pipeline/requirements.txt
pipeline/generate.sh        # uses the map stored in pipeline/raw
pipeline/generate.sh mapa   # downloads the current map first (release in OVERTURE=YYYY-MM-DD.N)
```

Terrain and satellite data are downloaded the first time. How the map was extended north, and how to go on, is in [docs/braco-do-norte-corridor.md](docs/braco-do-norte-corridor.md). Old Overture releases go offline, so the map in use is stored in `pipeline/raw/`.

| File | What it does |
|---|---|
| `world_bounds.py` | the bounds of the terrain and of the horizon, for today's map and for the regions planned to the north |
| `elevation_tiles.py` | works out which elevation tiles those bounds and the river need, downloads the missing or damaged ones; `--dry-run` only lists the range, and takes a region such as `braco-do-norte` |
| `overture.py`, `sat.py`, `dem.py` | downloads the map; downloads the satellite image; reads the terrain, and stops if a tile is missing |
| `build.py` | generates terrain, streets, buildings and the ground texture |
| `banks.py` | river bed, banks, level and waterline, on top of what `build.py` wrote |
| `south.py` | joins the strip south of z = 4228, made by `build.py` with `MUNDO_Z0=-1148`; afterwards `blood/join_south.mjs` merges the ground, the details and the undergrowth |
| `north.py`, `blood/join_north.mjs` | join a strip to the north of the published map, made by `build.py` with the new bounds. The strip goes to `game/blood/north`, and the town keeps its files and road numbers. [The steps](docs/braco-do-norte-corridor.md#adding-a-strip-to-the-north) |
| `street_profiles.py` | smooths the profile of all streets together in `height.bin` and fixes the bridge approaches; runs after `banks.py` |
| `embankments.py` | softens the roadside embankment where it is much steeper than the measured hill; runs once, after `street_profiles.py` |
| `avatars.py` | packs the Rocketbox (MIT) avatars and movements into `game/gente`; needs the GLB files and Node |
| `actions.py` | retargets the CMU action movements (BVH) to the game's skeleton and writes them to `game/gente/gente.bin`; runs after `avatars.py` and takes the BVH folder |
| `movements.py`, `fbx.py` | adds more Rocketbox movements to `game/gente/gente.bin` straight from the FBX files; runs after `avatars.py` and takes their folder |
| `faces.py` | adds to the output of `avatars.py` the facial expressions, where hair and beard grow, and each person's skin and hair color; runs after it and needs the Rocketbox `*_facial.fbx` files |
| `cow.py` | generates the cow |
| `cidade/aerial.py` | the state survey's height and roof for each building. It ignores a reading of 9 m or more that the footprint, the street and the neighbors do not support |
| `cidade/gaps.py` | finds map buildings that a block replaced without building anything there and writes the `q_z_gap*.py` blocks that fill them. Then run `rural.py gera` with those names, from `pipeline/cidade` |
| `cidade/pitches.py` | fits each sports pitch inside its outline, away from buildings, and writes the `q_z_pitch*.py` blocks and `blood/jogo/pitches.blood`, which keeps trees off them. Then run `assemble.py` for each block |
| `repair_blocks.mjs` | applies to the finished blocks the rules for stairs, fences and plants, for the blocks whose street sheets are not in the repository. Run it after building blocks, and then `slopes.sh`. A second run changes nothing |

## Tests

The browser tests only run on a Mac: they render on the GPU, through Metal. They need `npm install -g playwright` and its Chromium.

```sh
node tests/roda.mjs               # all of them together, with a single result at the end
```

It starts the room server, runs as many tests at once as the processor and memory allow, and does not repeat what already passed with the same files, Blood code included, the same Node, the same Playwright and the same system version. Before the first browser test, it checks on an empty page that Chromium renders through Metal. If it fell back to SwiftShader, which renders on the processor, the run stops there. Each passing test is recorded immediately, in `~/.cache/ludgero-testes` or in the folder set by `LUDGERO_TESTES`, so an interrupted run continues where it stopped. With uncommitted changes, or with a variable that changes what a test checks, such as `SEMENTE`, nothing is reused or recorded. The full startup test, which holds back one file at a time and takes far longer than the rest, only runs when there is a change to the code that downloads or opens files, their list, Node, Playwright or the system.

To run only what a change can affect, use `node tests/affected.mjs --changed`. [CONTRIBUTING.md](CONTRIBUTING.md#which-tests-to-run) explains it.

Pass part of a test's name to run only the matching tests. Options:

| Option | What it does |
|---|---|
| `--tudo` | runs the full startup test even without a change to loading |
| `--de-novo` | repeats even what already passed with these same files |
| `--lista` | only shows what would run |
| `--exato` | takes the names as whole names, so `roubo` does not also run `roubo em sala`. `abertura` still means every startup test |
| `--json` | prints the table of tests and runs nothing |

To run a single one:

```sh
node tests/blood/horas.mjs        # hours of play in seconds: reports calculations that blow up over time
node tests/blood/abertura.mjs     # holds back one file at a time during startup
node tests/blood/roubo.mjs        # stealing a car
node tests/blood/tiro.mjs         # shooting the driver of each model, a car that stops, burns and explodes; tiro_sala.mjs is the same with two players
node tests/blood/bebida.mjs       # buying drinks and getting drunk, by keyboard and touch, and reaching every shop on foot
node tests/blood/buzina.mjs       # the horn of each vehicle type: notes, start and end with the key, volume and ?mudo
node tests/blood/animal_sounds.mjs  # no bird, cricket, frog or idle cow in the background, day or night, and the other sounds still play
node tests/blood/android.mjs      # opens as on an Android with a limited GPU, and compares with an ordinary phone
node tests/blood/arvores.mjs      # the light phone mesh must not remove a tree, shrub or nearby part
node tests/blood/trajes.mjs       # intact, damaged and complete car: the three programs render the same as the earlier single program
node tests/blood/far_colour.mjs   # on the light path a vehicle keeps its colour when it changes to the far mesh
node tests/blood/pausa.mjs        # when paused the game stops rendering, resumes when needed, and never stops in a room
node tests/blood/lost_gpu.mjs     # an Android that loses the GPU while opening says so and reopens by itself
node tests/blood/slow_shaders.mjs # the page stays alive while a slow GPU builds the programs one at a time, like Firefox on Windows; --touch as on a phone, --stuck when the GPU never answers
node tests/blood/north.mjs        # drives from São Ludgero to Avenida Felipe Schmidt; --touch as on a phone, OUT=<folder> keeps a photo
node tests/blood/on_demand.mjs   # six scenes look the same without the programs that arrive later; OUT=<folder> keeps the photos
node tests/blood/loading_screen.mjs # on a slow computer, the loading screen keeps changing until the game is playable, and progress never goes back (`--touch`, `--firefox`)
node tests/startup/measure.mjs --browser=<executable> --kind=firefox   # times the startup in a real browser: screens, WebGL calls and stalls; --encode compresses text, JSON and WebAssembly as the published site does, --rate=<KB/s> slows the network
node tests/blood/benchmark.mjs    # the Benchmark button in Opções, from start to finish, on a simulated phone
node tests/blood/academia.mjs     # two players: one trains and the other sees the muscle (with `npm run dev` in servidor/)
node tests/blood/destroi.mjs      # a car dents, the driver is thrown out and the room sees the same (with `npm run dev` in servidor/)
node tests/blood/roubo_sala.mjs   # two players steal the same car (with `npm run dev` in servidor/)
node tests/blood/codigo_sala.mjs  # one creates the room, the other joins by typing the code; wrong code, full room, old version and phone keyboard (with `npm run dev` in servidor/)
node tests/blood/test_hooks.mjs   # ?teste opens the test hooks on localhost and on no other address (with `npm run dev` in servidor/)
node tests/blood/room_time.mjs    # only the host of the room changes the time and the rain (with `npm run dev` in servidor/)
node tests/blood/salas_abertas.mjs # one creates a public room, the other finds it in the list and joins; a private one does not show up; the creator removes someone (with `npm run dev` in servidor/)
node tests/blood/coleta.mjs       # telemetry on for everyone: first-visit notice, turning it off in Opções, and an invite that does not carry the choice
node tests/blood/telemetria.mjs --jogo   # telemetry from start to finish: crashing tabs, no internet, and nothing sent in the game with collection off (with `npm ci` in servidor/)
node --test tests/blood/visit.mjs   # loading stages, freezes and the early report with a simulated page (no browser)
node --test tests/roda.teste.mjs  # roda.mjs itself: what it repeats, reuses and forgets (no browser)
node --test tests/quadros/teste.mjs   # the calculations and refusals of the frame comparison (no browser)
node tests/types/check.mjs        # types of the page and the server: rejects errors that main does not have (CONTRIBUTING.md, Types)
node --test tests/types/check.test.mjs   # the type checker itself (no browser)
node tests/regras.mjs             # rejects new reads of m.altura/m.chao in code that moves things pow(1.-max( in shader programs, and comments in the code; accepts a commit
cd servidor && npm test           # room rules; npm run telemetria:teste tests the telemetry server
```

On every PR, GitHub runs the ones that need neither a browser nor a room: the runner, the frame comparison, server telemetry and the visit report (`.github/workflows/testes.yml`). The browser tests are left to the Mac.

To compare the smoothness of two commits on the computer's GPU, with fixed scenes and alternating repetitions ([tests/quadros](tests/quadros/README.md) explains what it measures and its limits):

```sh
node tests/quadros/quadros.mjs mede --commits=main,HEAD
```

`tests/propriedades/` holds fixed defects turned into properties: the rule is checked on random cases, with `jogo.wasm` running in Node, without a browser or GPU. It only needs Node 22.15 or newer:

```sh
node --test tests/propriedades/*.test.mjs
SEMENTE=7920 node --test tests/propriedades/mundo.test.mjs                 # repeats the case that failed
LUDGERO_REV=3db907d9^ node --test tests/propriedades/arquivos.test.mjs     # with the files from before the fix: it must fail
```

For a commit that does not carry `jogo.wasm`, first run `node pipeline/blood/game_at.mjs <commit>`, which builds its game in a temporary folder.

`VEZES=<n>` multiplies the cases. `LUDGERO_WASM=<file>` uses another `jogo.wasm`, to check against a defect put back by hand. `PONTE=hoje`, together with `LUDGERO_REV`, serves the game files by today's rule: without it, a commit from before `9c194c7c` stops everywhere, and the failure is not the one you are looking for.

GitHub runs all of them on every PR, in three parallel parts (`.github/workflows/propriedades.yml`). A failing test is not retried: a flaky case turns the PR red.

`tests/propriedades/defeitos.tsv` says, fix by fix, which property covers it, what is missing, or why it cannot be covered.

## What is not faithful yet

- About 30 buildings around the square and on Tombrock were made from street imagery. The other facades are invented: only the footprint and position are real.
- Morro da Cruz and the town gateway are in approximate positions.
- Smoothness has not been measured on a real GPU yet.

## License and credits

The code is under the [GNU AGPL, version 3](LICENSE). The project's own models, images, voice lines, sounds and music are under CC BY-SA 4.0. Third-party data and assets keep their original licenses. The license terms and attributions below are kept in their original Portuguese wording.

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
- Socos, pulos, levantar do chão e nado: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), uso livre, na conversão para BVH de Bruce Hahne.
- Materiais, céus e alguns objetos: ambientCG e Poly Haven, CC0. Lista completa em `game/mat/LICENCAS.csv`.
- three.js: licença MIT.

O Fusca, o Gol, o Focus, o Sandero, o Opala, a Hilux, o Peugeot 307, o Onix, o Chevette, o Monza, o Kadett, o Corsa, o Omega, o Uno, o Palio, a Strada, o Gol quadrado, o Del Rey, o Corcel, o Escort, o Celta, o Astra, o Vectra, a D-20, a S10, o Fiat 147, o Tempra, o Voyage, a Parati, a Saveiro, o Santana, o Passat, a Kombi, o Fiesta, a EcoSport, o Civic, o Corolla, o HB20, o C3, os vinte caminhões (Mercedes-Benz, Volkswagen, Ford, Volvo, Scania, Iveco, DAF e Hyundai), a XRE, a Biz, a Titan, a CG 160, a Bros, a YBR, a Twister, a Lander, a Hornet, a CB 400, a RD 350, a bicicleta motorizada, a motinha elétrica, a igreja, a praça, as fachadas, os sons e as músicas são feitos para este jogo. Os créditos precisam continuar visíveis no jogo.
