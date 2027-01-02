# Script options

What each script takes, for the ones that no other page describes in full. When you add an option, add it here.

## WebGPU experiment

### `experiments/webgpu/bench.mjs`

Times both backends over several browser launches, which vary more than the rounds inside one. Run build-wgsl.mjs first. It stops after the first pair on a busy machine. `--wait` gives it that many minutes in all to wait for a quiet one: leave it at 0 on a shared machine, where waiting only holds a place that others need. A launch is kept in the report but not counted when other programs used over 35% of the processor while it was timed, or the GPU was busy around it. Fewer than 6 quiet launches give no verdict. `--against` also times another version of replay/backend.mjs, in alternating order.

```sh
node experiments/webgpu/bench.mjs [--launches=8] [--rounds=4] [--frames=48] [--wait=0] [--save=folder] [--scene="bairro à noite"] [--against=backend.mjs]
```

### `experiments/webgpu/build-wgsl.mjs`

Builds the WGSL of every program in the game and validates it. Nothing here is loaded by the game.

```sh
node experiments/webgpu/build-wgsl.mjs [--out=folder] [--profile=desktop]
```

### `experiments/webgpu/check-browser.mjs`

Compiles every generated shader in Chromium, which refuses things that naga accepts. Run build-wgsl.mjs first. `--software` uses SwiftShader, for machines without a GPU. `--modules` stops at the shader modules and builds no pipeline.

```sh
node experiments/webgpu/check-browser.mjs [--out=folder] [--software] [--modules]
```

### `experiments/webgpu/check-caches.mjs`

Plays the scripted session of provas/desenho on two copies of the replay backend: one as it is, and one that forgets every cache before each draw. Both have to send the GPU the same thing for every draw. No GPU or browser is needed. Run build-wgsl.mjs first.

```sh
node experiments/webgpu/check-caches.mjs [--out=folder]
```

### `experiments/webgpu/check-memory.mjs`

Where the GPU process keeps its memory, on each backend, through a session: opening, driving, changing size, travelling, resting and, on WebGPU, losing the device. Each backend gets its own browser. macOS only, because it reads the system's own ledger (footprint). `--only` takes a list, and webgpu+keepmodules opens WebGPU with `?keepmodules`. `--short` stops after the first drive.

```sh
node experiments/webgpu/check-memory.mjs [--only=webgpu] [--query=...] [--short] [--size=1280x720] [--out=folder] [--save=folder]
```

### `experiments/webgpu/check-opening.mjs`

What the GPU process holds while the game opens, against what the page asked for and what the GPU has not finished yet. Every opening gets its own browser, and the order of the sides turns around every round. macOS only: the peak is the one the system keeps for the process.

```sh
node experiments/webgpu/check-opening.mjs [--rounds=4] [--sides=webgl2,webgpu] [--size=1280x720] [--out=folder] [--save=folder]
```

### `experiments/webgpu/check-phases.mjs`

Where the time of an opening goes, stage by stage, on WebGPU and on WebGL 2 in the same browser. Every opening gets its own browser, and the order turns around every round. The WebGL 2 side is the game's own code, served from this machine, so downloads cost next to nothing. The result is about this machine and says nothing of another one. Only a pair whose two openings found the machine quiet counts. The others are printed as a hint.

```sh
node experiments/webgpu/check-phases.mjs [--browser=firefox] [--rounds=3] [--sides=webgl2,webgpu] [--quiet=60] [--out=folder] [--save=folder]
```

### `experiments/webgpu/check-play.mjs`

Plays the WebGPU game that play.mjs serves, and checks that it always ends on something playable. Run build-wgsl.mjs first. `--profile` then drives a little more and lists what takes the time of the page's thread and, on WebGPU, of the GPU. `--compare` also plays the same route on WebGL 2 and prints both. Times mean nothing on a busy or simulated GPU.

```sh
node experiments/webgpu/check-play.mjs [--seconds=20] [--size=1280x720] [--compare] [--profile] [--browser=chromium|chrome|firefox] [--headed] [--software] [--save=folder] [--out=folder]
```

### `experiments/webgpu/check-rooms.mjs`

Two players in one room, one on WebGPU and the other on WebGL 2. Each has to see the other move, and the one on WebGPU has to come back to the room on WebGL 2 after losing the device. Run `npm ci` in servidor/ and build-wgsl.mjs first. Each player has their own browser, as on two computers. Pages of one browser share its GPU process, and there every small step of an opening waits for the frames of the other page.

```sh
node experiments/webgpu/check-rooms.mjs [--rooms=8791] [--software] [--out=folder] [--save=folder]
```

### `experiments/webgpu/culling.mjs`

Culls the city's meshes on the GPU and checks the answer against the engine's own, on the same input. See culling/README.md.

```sh
node experiments/webgpu/culling.mjs [--place=0,1,2,3] [--engine=jogo.wasm] [--out=folder] [--rounds=6] [--frames=96] [--pictures] [--serve] [--software]
```

### `experiments/webgpu/play.mjs`

Serves the game of this checkout with WebGPU, to play in a browser on this computer. Production is not involved. Run build-wgsl.mjs first. `--rooms` is the port of a room server: npx wrangler dev, in servidor/. `?render=webgl` opens the same page with WebGL 2, and `?render=webgpu` tries again after a failure.

```sh
node experiments/webgpu/play.mjs [--port=8795] [--rooms=8787] [--out=folder]
```

### `experiments/webgpu/probe-device.mjs`

Does a WebGPU device survive on this machine with nothing of the game on the page? It clears a canvas for 300 frames with each set of browser options. Written because the device went away by itself in CI.

```sh
node experiments/webgpu/probe-device.mjs
```

### `experiments/webgpu/replay.mjs`

Draws one real frame of the game with WebGL 2 and WebGPU and compares pictures and times. Run build-wgsl.mjs first. `--profile` measures each WebGPU pass. `--cpu` lists the functions that take the JavaScript time of the WebGPU side. `--route` plays a stretch of the game on both at once (walking, driving, night, rain) and compares pictures along the way. `--backend` plays another version of replay/backend.mjs, to compare the two. `--dawn` turns on Dawn debug toggles, such as disable_robustness, to explain a result: never compare backends with it. The game is the one in this checkout. Only the copy of ponte.js that this server hands out is changed.

```sh
node experiments/webgpu/replay.mjs [--save=folder] [--rounds=6] [--frames=48] [--size=1280x720] [--scene="bairro à noite"] [--profile] [--cpu] [--route] [--backend=file] [--dawn=toggle,toggle] [--software]
```

## Building and assets

### `pipeline/blood/built.mjs`

Says whether jogo.wasm was built from the Blood code in this folder. compila.sh records the build in built.json, which git ignores.

```sh
node pipeline/blood/built.mjs   # fails, with the command to run, when jogo.wasm is missing or out of date
node pipeline/blood/built.mjs --key   # prints the hash of what jogo.wasm is built from
node pipeline/blood/built.mjs --record <key>   # records that jogo.wasm was built from the code with that hash
```

### `pipeline/blood/game_at.mjs`

The game of any commit as the site publishes it, in a folder kept between runs. Compiles when the commit does not carry jogo.wasm.

```sh
node pipeline/blood/game_at.mjs <commit>   # prints the folder
```

### `pipeline/blood/server_tables.mjs`

Writes what the server takes from `protocol.mjs`: the positions, limits and poses, in `blood/server/wire.blood`. Run it after changing one of them, and then `compila.sh`.

```sh
node pipeline/blood/server_tables.mjs
node pipeline/blood/server_tables.mjs --letters   # also the characters a nickname cannot have and the letters that look like others, from the Unicode version of this Node
```

### `pipeline/blood/versao.mjs`

Writes proto.js, readouts.js, the packs and somas.js, and keeps hashes out of the files git keeps.
- `--confere` writes nothing and fails when something is out of date. Checks jogo.wasm too
- `--publish` also fills in the hash of every ?v=, the import map and the preload list. Only for a folder that will be published and never committed
- `--no-wasm` for checks that never open the game: somas.js gets no hash for jogo.wasm. With `--confere`, checks only what git keeps

### `pipeline/gerador/window.py`

Cuts one 8192 m square out of the published map, the size the old game can load. The south window starts 2048 m further south, like the one south.py writes.

```sh
python3 window.py north|south OUT_FOLDER
```

### `pipeline/igreja/quantize.py`

Shrinks a GLB with no visible loss: normals in 8 bits, vertex color in 8, UV in 16 when it fits in 0..1. Uses only KHR_mesh_quantization, which GLTFLoader reads without a decoder.

```sh
python quantize.py file.glb [more...]
```

### `pipeline/marca/brand.py`

Ludgero branding: menu font, icons and the wordmark in SVG. The font is variable Archivo (OFL), from https://github.com/google/fonts/tree/main/ofl/archivo. Needs fonttools, brotli, numpy and pillow. Writes game/fonts/archivo.woff2 (Latin only, weight 400 to 900, width 75 to 125) and the four icons, and prints the wordmark to paste into game/index.html.

```sh
python3 pipeline/marca/brand.py "Archivo[wdth,wght].ttf" game
```

## Proofs

### `provas/desenho/_occlusion_simd.mjs`

Compares the occlusion buffer of a base commit with this tree, in real scenes: same bits, same draws, and the time of each. Batches are short and the versions take turns, so a busy machine disturbs all of them alike; the ratio is taken round by round. It builds copies with three extra exports; the shipped jogo.wasm is not touched. `scalar` is this tree built without SIMD128.

```sh
node provas/desenho/_occlusion_simd.mjs [base commit, default origin/main]
```

### `provas/desenho/frame_digests.mjs`

One line per frame: a hash of every bridge call with its lists decoded and, every third frame, of all people, vehicles and cows. Two builds that draw and simulate the same give the same file.

```sh
node provas/desenho/frame_digests.mjs <script|phone|tour|phone-tour|drive> <jogo.wasm> <out>
```

### `provas/desenho/frame_times.mjs`

Processor time per frame of two builds, without the GPU. Both run in one process and take turns frame by frame, so they see the same machine noise. Pass the same file twice to see that noise.

```sh
node provas/desenho/frame_times.mjs <square|avenue|night|drive> <before.wasm> <after.wasm> [frames]
```

## Server

### `servidor/compare.mjs`

Sends the same random session, garbage included, to the room of another commit and to this one, and stops at the first message, close, stored row, timer or list report that differs.

```sh
node servidor/compare.mjs --base f665f16b8 --runs 300 --steps 120 --seed 1
```

### `servidor/measure.mjs`

Records 32 simulated players and replays them through the room of another commit and through this one, in turns. Prints the processor time per message. The sockets are fake, so the cost of Cloudflare's own sending is not in it.

```sh
node servidor/measure.mjs --base f665f16b8 --layout town --seconds 20 --rounds 12   # or --layout crowd
```

## Tests

### `tests/blood/animal_sounds.mjs`

Stands still in the square, on a street and beside the cows, by day, at night and in the rain, and lists every sound the page starts: no animal in the background, and the rest still there. With the folder, writes 20 s of each quiet scene there as WAV. RAIZ=other/game listens to another version of the game.

```sh
node tests/blood/animal_sounds.mjs [folder]
```

### `tests/blood/buzina.mjs`

Presses H on each kind of vehicle and listens to what goes to the speakers: notes, start, end, volume and `?mudo`. With the folder, writes a WAV of each one there. RAIZ=other/game listens to another version of the game.

```sh
node tests/blood/buzina.mjs [folder]
```

### `tests/blood/draw_calls.mjs`

Counts the native draw calls of one frame, by pass, in the square and on the avenue. WEBGL_multi_draw is hidden, as in Firefox, so each range of a batch is one call. This is still Chromium: it gives counts, not Firefox times.

```sh
node tests/blood/draw_calls.mjs [extra address parameters]
```

### `tests/blood/far_colour.mjs`

On the light path (weak GPU) a vehicle more than 10 m away uses its far mesh. Its colour must not change when the mesh does. The photos show the first model named, or the accelo.

```sh
node tests/blood/far_colour.mjs [--photos=<folder>] [model...]
```

### `tests/blood/loading_screen.mjs`

Opens the game on a slow computer (processor, network and GPU) and follows what the player sees, from the first paint until the game is playable: the stage or the progress must keep changing, and progress never goes back.

```sh
node tests/blood/loading_screen.mjs [--touch] [--firefox] [--cpu=4] [--gpu=<ms per program, 0 for the real GPU>] [--rate=<KB/s>] [--out=<folder for the timeline, the video and a still of each stage>]
```

### `tests/blood/on_demand.mjs`

The game opens before the programs that can wait. Each scene opens in a page of its own and stops in time. It is photographed without those programs, then they arrive, and the very same moment is photographed again: nothing may be missing or painted wrong. A third photo of that moment is wrong on purpose and has to be refused, or the limits prove nothing. OUT=<folder> keeps the photos. `--light` does it with the drawing that Leve uses on a computer.

### `tests/blood/recovery.mjs`

Takes the WebGL context away from the running game and checks where the player lands. It starts its own server; run `npm ci` in servidor/ first.

```sh
node tests/blood/recovery.mjs [cases] [--port=8792] [--photos=folder]
```

### `tests/name_readouts.mjs`

Replaces the numbers of the readouts with their names: g.n(48) becomes g.n(GAME.nearVehicle). Safe to run again. A branch from before the names merges main as CONTRIBUTING.md says (adopt.mjs, or git merge). If these files conflict, what main did to the lines in question is mostly this script, so take one side, bring back by hand what the other side really changed, and let the script name the numbers. A branch with arms of its own in mede, veiculo or alguem resolves blood/jogo first: its arms need names too.

```sh
node tests/name_readouts.mjs   # every file of the page and of the tests
node tests/name_readouts.mjs --confere   # writes nothing and counts the numbers that are left
git checkout --ours -- <file>; node tests/name_readouts.mjs; pipeline/blood/compila.sh
```

### `tests/quadros/split.mjs`

Splits a frame into simulation, JavaScript, the calls sent to the GPU, and the wait for the GPU, on the settings of a weak laptop. `--query="&light=0"` opens Leve as it was before it had its own drawing, `--photos=folder` saves each scene and `--window=1280x720` changes the size of the page. Firefox has no WEBGL_multi_draw, so each piece of a mesh is one call there. `--no-multidraw` gives Chromium the same handicap. `--slow` divides the speed of Chromium's page, not of its GPU process.

```sh
node tests/quadros/split.mjs [--browser=firefox|chromium] [--slow=3] [--no-multidraw] [--rounds=3] [--frames=24] [--only=square] [--sets='{"a":{},"b":{"weight":4}}']
node tests/quadros/split.mjs --parts [--browser=...]   # what each part of the picture costs the GPU, with the game's own ?custo, about 3 minutes
```

### `tests/quadros/stalls.mjs`

The worst moments, not the average: opens `?medir=trancos` with the settings of a weak laptop, once per side and alternating, and pools the frames. `--gpu=6` sends every draw six times, so a fast GPU takes about as long as a weak one, and `--slow=4` divides the speed of the page (Chromium only). Without them a fast computer sits at the pace of its screen and the worst moments do not show.

```sh
node tests/quadros/stalls.mjs [--pairs=3] [--browser=firefox] [--sides='{"before":"&light=0","after":"&light=1"}'] [--slow=1] [--gpu=1] [--photo=file.png]
```

### `tests/startup/measure.mjs`

Times the startup of the game in a real, unautomated browser. The page reports its own times to this local server, so nothing reaches the public telemetry. `--play` enters the game and walks.

```sh
node tests/startup/measure.mjs --browser=<executable> [--kind=firefox|chrome] [--runs=cold,warm] [--timeout=<s>] [--query=<extra>] [--rate=<KB/s for the whole page>] [--angle=<ANGLE backend of chrome>] [--prefs=<JSON of Firefox prefs>] [--game=<folder>] [--hide=<WebGL extension>] [--options=<JSON of saved game options>] [--after=<s to keep watching once ready>] [--play] [--out=<file.json>] [--headed]
```
