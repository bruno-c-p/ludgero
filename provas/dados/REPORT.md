# Slice `dados`: what the published files must satisfy

Each script prints one line per invariant (`VERDICT ID claim`) and exits with 0 only when every verdict matches the expected one. All of them accept `--muta`, which breaks a copy in memory and makes each line change (seen for every line below; in `hashes.mjs`, `--muta FILE` and `--some FILE`).

```
for s in hashes ground streets square muscle vehicles pln_equal order glb; do node provas/dados/$s.mjs; done
```

Times measured with the machine shared with other agents: from 0.2 s to 33 s (`pln_equal.mjs`).

| ID | Invariant | Where | Verdict | Method | Evidence |
|---|---|---|---|---|---|
| S1 | The hash of each file in `somas.js` is that of the published file | `pipeline/blood/versao.mjs`, `game/blood/rede.js:49` | PROVED | all 3686 | `hashes.mjs` |
| S2 | Every data file in the `DADOS` folders has a hash | `versao.mjs:9` | PROVED | all | `hashes.mjs` |
| S3 | Every file in the CEDO lists exists and has a hash | `pacotes.mjs`, `rede.js:66` | PROVED | all | `hashes.mjs` |
| T1 | `pac/*.bin` is the exact joining of the files in the list, in the order `rede.js` splits them | `pacotes.mjs:10`, `rede.js:61` | PROVED | the 25 | `hashes.mjs` |
| T2 | Every `.b.bin` twin opens to the original without the outer gzip | `pacotes.mjs:25`, `rede.js:51` | PROVED | the 43 | `hashes.mjs` |
| T3 | `piso/` and `detalhe/` never reach the game without the gzip | `pacotes.mjs:9` (miolo), `ponte.js:220`, `piso.blood:63` | LATENT | every pack and all 590 files | `hashes.mjs` |
| C0 | The ground chunks are 0..319 and `longe` | `jogo.blood:1532` | PROVED | all | `ground.mjs` |
| C1 | Each chunk has the exact size `Mundo.chega` asks for | `mundo.blood:218` | PROVED | the 320 | `ground.mjs` |
| C2 | Every tile index exists (`< 9 + nt`) | `mundo.blood:237,350` | PROVED | the 320 x 1024 | `ground.mjs` |
| C3 | Every ledge index exists (`<= ns`) | `mundo.blood:238,443` | PROVED | the 320 x 1024 | `ground.mjs` |
| C4 | The edge of each chunk has the height of the start of its neighbour | `mundo.blood:225`, `ground_tiles.py` | PROVED | all 604 borders | `ground.mjs` |
| C5 | `longe.bin` has the size `Mundo.longe` asks for | `mundo.blood:121` | PROVED | the file | `ground.mjs` |
| R0 | Every street has two points or more, finite and within 8192 x 10240 m | `ruas.blood:48`, `Rua.em` | PROVED | the 1955 | `streets.mjs` |
| R1 | The numbers in `cant` are streets that exist | `ruas.blood`, `mundo.json` | PROVED | the 101 | `streets.mjs` |
| R2 | `cant` are the avenue lanes with a median on today's map | `world.mjs`, `medians.mjs` | PROVED, fixed | the count over the 1955 streets; on the old map it gives the 101 of the JavaScript game | `streets.mjs` |
| R3 | Every lane in `cant` ends at a junction | `transito.blood`, `sai_na_rua` | PROVED, fixed with R2 | the 101 | `streets.mjs` |
| R4 | The streets `Ruas.rota` travels form a single piece | `rota.blood:56,104` | REFUTED | the 1270 | `streets.mjs` |
| P0-P3 | `praca_planta.blood` is the copy of `PLANTA` (outline, flower beds and ends) | `praca_planta.blood`, `pipeline/gerador/js/praca_planta.js` | PROVED | every number | `square.mjs` |
| P4 | The holes of the flower beds go into the copy | `praca_planta.blood:7`, `avulsas.blood:172`, `pombos.blood:67` | OPEN | flower bed 6 has a hole, which the copy loses | `square.mjs` |
| M1 | `REACH` in `muscle.py` is the number in VS_GENTE | `muscle.py:17`, `sombreado.blood:584` | PROVED | both texts | `muscle.mjs` |
| M2 | The 15 muscle files have the right size and the body stretches of today's `gente.bin` | `treino.blood:317` | PROVED | all | `muscle.mjs` |
| M3 | No point with a facial expression has type 2 or more (the shader decides muscle by `aT > 1.5`) | `gente.blood:125`, `sombreado.blood:584` | PROVED | the 15 bodies | `muscle.mjs` |
| K0-K3 | In the 935 vehicle and object parts, the tables fit, `ni` closes a triangle and every index (once undone) is smaller than `n` | `modelo.blood:270,288` | PROVED | all | `vehicles.mjs` |
| K9 | The port of `planos` used in the proofs opens the 2365 PLN1 files the same as `desfaz` in `game/js/aperto.js` | `aperto.blood:44` | PROVED | all | `pln_equal.mjs` |
| G1-G4 | The 15 glTF files `le_glb` reads have the fixed format it assumes, equal counts, tables inside and indices smaller than the points | `modelo.blood:37-89` | PROVED | the 180 primitives | `glb.mjs` |
| G5 | `arv/c` and `arv/m` keep the geometry of the original | `pipeline/blood/models.py` | PROVED | the 14 | `glb.mjs` |
| O1 | `world.json` and `mundo.blood` describe the same world | `mundo.blood:5-14` | PROVED | the numbers | `order.mjs` |
| O2 | The numbers in `ground_tiles.py` are those in `mundo.blood`, and the header of `longe.bin` says CX by CZ | `ground_tiles.py:17,87`, `mundo.blood:119` | PROVED | the numbers | `order.mjs` |
| O3 | `height.bin` covers the world in `world.json` | `build.py`, `south.py` | PROVED | the file | `order.mjs` |
| O4 | `generate.sh` rebuilds the published world | `generate.sh`, `build.py:277`, `south.py` | REFUTED | reading the text, not run | `order.mjs` |
| O5 | `gullies.py` runs after each `build.py` | `gullies.py:2`, `generate.sh` | REFUTED | reading the text, not run | `order.mjs` |
| O6 | `embankments.py` never runs twice on the same terrain | `embankments.py:2` | LATENT | reading the text | `order.mjs` |

K0-K3 and G1-G5 read the files after `pln.mjs` opens them. It is a line-by-line port of `planos` (`aperto.blood`). K9 shows that this port gives the same bytes as the decoder published in `game/js/aperto.js`; that `planos` in Blood gives the same bytes was checked only by reading, not by running `jogo.wasm`. The street joining (R3, R4) is also a port, of `Ruas.emenda`.

## REFUTED and LATENT

**R2, stale `CANTEIRO` (fixed).** `world.mjs` now does the count on each map and saves the numbers in `cant`, next to the streets. What used to happen: `lugares.blood` was written in 818c89f1 (Dec 24) and holds street numbers. In a12f9b27 (Dec 27) the map grew 2 km to the south and the street list in `mundo.json` changed order. Today 54 of the 101 numbers point to another street: 635, which was a lane of Avenida Monsenhor Frederico Trombock, is now Rua 12 de Junho. It happens in every game. On a marked street traffic goes one way only, close to the middle (`faixa_de` 0.3 m), and does not turn back at a dead end. The real lanes lost the mark and got cars in both directions. `places.mjs` no longer runs by itself, because `TIRA` imports the JavaScript game removed in 1efc3ac6. Smallest fix: `world.mjs` saves the median mark on each street in `mundo.json` and `ruas.blood` reads it from there, so the mark travels with the street. For now, it is enough to swap the numbers for today's (`streets.mjs` prints where each street went).

**R3, a median on a dead-end street (fixed with R2).** It is a consequence of R2: 5 streets marked by mistake (among them Rua Irmã Adelina, Rua Catarina Becker Soethe, Rua Augusto Becker and Rua Copobrás 3; `streets.mjs` lists the first four) end without a junction at end 1. `sai_na_rua` always sends the car on a median street forward and skips the turn at the dead end (`transito.blood:462`). I did not reproduce in the game what the car does on reaching the end. The R2 fix solves it.

**R4, street islands.** The 1270 car streets form 9 pieces. Outside the largest there are 13 streets in 8 islands (of 3, 2, 2, 2...). A route that starts or ends on one of them comes out of `Ruas.rota` as a straight line to the destination (`rota.blood:104`): the patrol car and the map arrow cross blocks. The damage is small and the cause is known. Fix: join the island in `build.py` to the street it came loose from, or let `perto_de_carro` look only at the largest piece.

**T3, piso/detalhe opened in the twin (LATENT).** `pacotes.mjs` removes the outer gzip (`miolo`) from every file that is a single gzip, before building the Brotli twin of a pack. `piso/` and `detalhe/` must arrive closed: the game opens each gzip by its position (`ponte.js:220`) and, if it is already open, `pedaco` in `piso.blood:63` gives empty without warning. Today 71 files in `piso/` and 7 in `detalhe/` are a single gzip, but none of them is in a pack with a twin: the 13 from `piso/` that startup asks for have several gzips. What holds it back is the choice in `cedo.json`. When the starting place changes, Safari 18.4 or newer loses the pavement of those chunks. `miolo` already receives the file name and does not use it: the fix is to return `d` when the name starts with `piso/` or `detalhe/`.

**O4, generate.sh does not rebuild the world.** `generate.sh` runs `build.py`, which writes `world.json` without `NZ` (8192 m north to south), and never runs `south.py`, the only one that joins the southern strip and writes `NZ = 2561`. `mundo.blood` has `CZ = 20` and `LADO_Z = 10240` written by hand. Whoever runs `generate.sh` publishes a world 2 km smaller than the reader expects, and the southern ground disappears. I did not run `generate.sh`, because it writes to `game/` and needs the raw data: the proof is the reading of the text. Fix: add to `generate.sh` the second pass with `MUNDO_Z0=-1148`, `south.py` and `join_south.mjs`, or make `ground_tiles.py` and `world.mjs` refuse a `world.json` without `NZ`.

**O5, gullies.py missing from generate.sh.** `build.py` rewrites `mask.webp` and `generate.sh` does not call `gullies.py`, whose header says to run it only once, on top of the mask that comes out of build.py. After `generate.sh` the ravine woods disappear without warning. Fix: `python3 ../gullies.py ../../game/data` right after `build.py` in `generate.sh`.

**O6, embankments.py repeated (LATENT).** Its header says each repetition softens the terrain a little more, and nothing marks that it already ran. In `generate.sh` it runs once, right after `build.py` rebuilds `height.bin`. Only someone calling it by hand repeats it. Fix: `build.py` saves the raw terrain separately and `embankments.py` always starts from it.

**P4, a hole in the flower bed (OPEN).** Flower bed 6 of the plan has a long hole, of about 15 m, between (-4.6; 31.8) and (9.0; 24.7). The copy takes only the outer ring, so Blood paints the hole as flower bed and the pigeons treat it as one. No other polygon in the plan covers that point. The square still has to be looked at to say whether the hole is a path that disappeared or a leftover in the plan.

## What I read and what was left out

Read: `rede.js` (requests, twins, packs), `ponte.js` (what goes opened to the game), `pacotes.mjs`, `versao.mjs`, `generate.sh`, `mundo.blood` (chunks and longe), `ruas.blood`, `rota.blood`, the part of `transito.blood` about medians, `lugares.blood` and `places.mjs`, `praca_planta.blood`, `muscle.py`, `treino.blood` (muscle), `gente.blood` (`le_gente`, `rosto`), `modelo.blood` (`le_glb`, `Lendo`, `desfaz_indices`), `aperto.blood`, `game/js/aperto.js`, `ground_tiles.py` (header and numbers), `models.py` (list), the start of `piso.blood`, and the headers of `build.py`, `south.py`, `gullies.py`, `embankments.py` and `plateau.py`.

Not read, or only skimmed: the readers `cidade`, `avulsas` (except the plan of the square), `bosque`, `folhas`, `folhagem`, `detalhe`, `lugares` (except `CANTEIRO`), `beira`, `capim`, `serra`, `nave`, `carta`, `marcos`, `patios`, `copa` and the doors in `destroco`. That left without proof the formats of `quadras.json`, `arv/q/*` and `arv/q/longe/*`, the inside of `piso/*`, `detalhe.bin` and `detalhe/*`, `mato.bin`, `pele.bin`, `beira.bin`, `serra.bin`, `guias.bin`, `nave.bin`, `pecinhas.bin`, `portas/*.bin`, `mapa.bin`, `vaca.bin` and the vehicles' `.perto.bin`, which `vehicles.mjs` opens as PLN1 but whose door cutouts I did not check. I also did not check the order of the photo layers between `skin_glsl.mjs` and `sombreado.blood`. The other `.blood` files written by a program (`frota`, `nave`, `parede`, `patios`, `pele_glsl`) may have the same problem as R2 if they hold street or block numbers. I only checked `lugares.blood`.

`game/arv/fachadas.bin` is published and has a hash, but no Blood reader asks for it.
