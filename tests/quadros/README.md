# Comparing the smoothness of two commits

```sh
node tests/quadros/quadros.mjs mede --commits=main,HEAD     # measures both, alternating, and compares
node tests/quadros/quadros.mjs compara A.json B.json        # compares two saved files again
node tests/quadros/quadros.mjs mede --rapida                # only checks that the command works
node --test tests/quadros/teste.mjs                         # calculations and refusals, no browser
```

Without arguments, the command shows every option. It needs Playwright and its Chromium, like the other tests. The default session has 5 runs of 7 scenes on each commit and should take about 13 minutes on a MacBook M1, judging by the short rehearsals. Keep the machine plugged in, with no other test, browser or game open. If it is shared with other tests, `--espera=40` waits up to 40 minutes in total for the machine to be free before each run, and redoes the contended ones.

The command, its options, the scene names and the fields in the JSON files are in Portuguese because the saved baseline depends on them. `ajuste.regua` is a hash of `pagina.js`, of the function injected into the page (`inPage`), of the scenes and of the clock. Changing the text of any of them, even a variable name, makes `base/m4.json` incompatible.

## What it does

1. Takes the game of each commit as the site publishes it and serves it locally. A commit that does not carry `jogo.wasm` is built first (`pipeline/blood/game_at.mjs`), which needs Blood unless this folder has a build of the same Blood code. What is not in a commit is left out. The copies stay in the system's temporary folder, about 320 MB for each version of the game.
2. Opens the game with `?medir&tempos` in a Chromium without a window, with a new profile for each run. In place of `game/blood/medir.js` it delivers `pagina.js`, so both commits are measured by the same code. The rest of the game does not change.
3. With more than one run, opens each commit once and discards it. Then it alternates: A, B, B, A, A, B...
4. In each scene, puts the player at the set place and hour, waits for the city, paints 3 seconds without counting and measures 5.
5. Saves one JSON file per commit, with every frame, a photo of each scene from the first run, and `comparacao.json`.

The page clock is fixed. The game uses the minute to draw which models are in traffic, and without that two sessions would have different cars.

## Where the time of a frame goes

`node tests/quadros/split.mjs` opens the game with the settings of a weak laptop, in Firefox by default, and separates simulation, JavaScript, calls sent to the GPU and the wait for it. It counts the real calls: Firefox has no `WEBGL_multi_draw`, so what the game counts as one draw can be several there. `--parts` shows what each part of the picture costs the GPU. The options are at the top of the file. It alternates its sets, but refuses nothing: read the load it prints before trusting a number.

## The numbers

**Startup.** Milliseconds from the start of the page to each step of `?tempos`. The verdict uses only `aberto`, shown as startup. The files come from the computer itself, so a player's network time does not appear.

**Execution.** p50, p95 and p99 of the frame time in each run. The table shows the median of the runs, with the lowest and the highest. p95 needs 20 frames and p99 needs 100.

| `--ritmo` | What a frame is | What it is for |
|---|---|---|
| `livre` | from the start of the frame until the GPU finishes, one at a time | comparing the cost between commits |
| `tela` | interval between two frames painted at the display pace | seeing lost frames; below the display pace, it shows no gain |

`CPU p50` is the part of the frame spent in JavaScript and WebAssembly. `GPU wait p50` is the rest of the frame, only with `--ritmo=livre`: the GPU working and the calls being passed on to it. The GPU timer (`EXT_disjoint_timer_query_webgl2`) is not used because on a Mac it exceeds the time of the frame itself. `GPU process` is the CPU time Chromium spends, in another process, to pass the calls to the GPU, on average per frame. `limit` says whether most of the frame went to the CPU or the GPU, or whether the display held the pace.

**Memory.** In MB, with the city open and after the scenes. `JavaScript` is what is left after a garbage collection. `page process` and `GPU process` are what the system charges to each one (`footprint`), only on a Mac. The GPU one includes meshes, photos and targets. The verdict uses the measurement after the scenes.

## The reference measurement

`base/m4.json` is a default session on a Mac mini M4, on 2026-12-29, with the game from `main` at `c1b24568`. To measure again when the game changes:

```sh
node tests/quadros/quadros.mjs mede --commits=main --espera=10 --saida=/tmp/base
node tests/quadros/quadros.mjs compara tests/quadros/base/m4.json /tmp/base/1-*.json   # no verdict, only to look at
cp /tmp/base/1-*.json tests/quadros/base/m4.json
```

Only replace the file with a session from the same machine, with the 5 runs, no failure and no busy machine. To know whether a change helped, measure both commits together (`--commits=main,HEAD`): comparing with the file shows the numbers, but never gives a verdict.

## When there is no verdict

`compara` exits with 5 and shows no difference if the machine, the system, the power source, the browser, the GPU, the painted resolution, the quality, the scale, the scenes, the duration or the measuring code changes.

The numbers appear, but as `inconclusive`, with fewer than 5 runs, a failure in the page, a busy machine, a simulated GPU or commits measured in separate sessions.

`faster` and `slower` need p below 0.01 in the rank sum. With 5 runs on each side, that only happens when all the runs of one commit fall on one side of the other's. There are 47 comparisons in the default session, so expect one false alarm every three sessions. Confirm by repeating the session. `--commits=HEAD,HEAD` shows the noise of the machine.

## Limits

- `aberto` is not anyone's first visit. On an M1, the very first startup took 33 s and the following ones 5 s, even with a new profile. The likely cause is the system keeping the GPU programs and the files already read. The rehearsal is there to discard that first one.
- `livre` does not let the CPU and the GPU work at the same time, as in the normal game. It is for comparing, and 1000 divided by it is not the player's fps.
- Without a window, the cost of showing the image on the monitor is left out.
- Traffic and people start from the same draw, but follow real time and vary between runs. The JSON file keeps the draws, triangles, cars and people of each scene for checking.
- A busy machine means CPU above 35% or GPU above 30% with the measuring Chromium closed, before or after each run, or other programs above 35% of the CPU during a scene. GPU use by other programs during the scene is not seen, and outside it is only read on a Mac.
- It holds for the machine and the Chromium of the session. It does not measure phones, Safari or Firefox.
- The commit must have `game/blood/medir.js` and `?tempos`.

Exit codes: 0 correct, 1 failure in a run, 2 wrong request, 3 busy machine, 4 no real GPU, 5 incompatible measurements.
