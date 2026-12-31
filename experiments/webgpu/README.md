# WebGPU experiment

Tooling to find out whether the game can draw with WebGPU. The game does not load anything from this folder, and WebGL 2 stays the only backend in production.

Shaders are still written once, as GLSL inside `blood/jogo`. WGSL is generated from them and is not committed.

[play/README.md](play/README.md) is about playing a whole match on it.

## Build and check the shaders

```sh
cargo install naga-cli --version 31.0.1 --locked   # or point NAGA to the binary
node experiments/webgpu/build-wgsl.mjs             # writes out/shaders.json, about 10 s
node experiments/webgpu/check-browser.mjs          # compiles every shader and pipeline in Chromium
node --test experiments/webgpu/test/*.test.mjs
```

`uv` is needed because the headless session opens one photo with Pillow. `check-browser.mjs` needs Playwright, found the same way as in `tests/quadros`.

1. `shaders/capture.mjs` plays the scripted session of `provas/desenho/banca.mjs` with the real `jogo.wasm` in Node, and keeps every program the game asks for. It runs once per device profile: `desktop`, `phone` and `phone-weak`.
2. `shaders/vulkan.mjs` rewrites each program as the GLSL that naga reads, and describes its uniforms, textures and attributes. [Below](#what-a-backend-has-to-follow) are the conventions a backend has to follow.
3. naga translates it to WGSL, `finishWgsl` fixes two things in the result, and naga validates it again.
4. `out/shaders.json` maps the hash of the exact GLSL that WebGL would compile to its WGSL modules and interface.

Any program that does not translate fails the build. Any GLSL that the rewriter does not know throws instead of guessing.

## What a backend has to follow

- group 0: binding 0 is the frame table (uC), binding 1 the other uniforms, both std140 and visible to both stages.
- group 1: texture i at binding 2i, its sampler at 2i+1.
- Y is flipped in the vertex stage, so row 0 of every render target is the bottom one, as in WebGL. gl_FragCoord, dFdy and
  texture reads then match. Winding flips too: GL's CCW is WebGPU's "cw". The canvas needs one flipped copy at the end.
- constant 0 (HALF_Z) is 1 when the draw uses GL's -1..1 depth.
- constant 1 + location is the integer range (255, 32767...) of an attribute that WebGL read as a plain integer. WebGPU cannot
  turn integers into floats when it fetches them, so they come in normalized and are scaled back here. 0 leaves it alone.
  -1 is for 32-bit integers, which have no normalized format: each comes in as two unorm16 halves, low half first. That is why
  attributes of one or two numbers are declared as vec4.

## Limits

- Coverage is what the scripted session asks for. A program that only appears elsewhere is not in the manifest, so a backend must treat an unknown hash as "use WebGL 2".
- naga accepts shaders that browsers refuse. That is why `check-browser.mjs` exists, and it only covers Chromium.
- Phones without a render format for multisampling (`SEM_AMOSTRAS`) and the debug switches of `ponte.js` (`?sem=`, `?prova=`, `?custo`) are not covered.

## Cull on the GPU

[culling/README.md](culling/README.md) moves the choice of city meshes to a compute shader and checks it against the engine.

## Replay a real frame on both backends

```sh
node experiments/webgpu/build-wgsl.mjs
node experiments/webgpu/replay.mjs                                      # pictures and times
node experiments/webgpu/replay.mjs --rounds=0 --scene="praça na chuva"  # pictures only
```

The test server hands out a changed copy of `ponte.js` (`replay/bridge.mjs`). Every `gl_*` call of `jogo.wasm` goes to WebGL as usual and then to `replay/backend.mjs`, the same functions on WebGPU. Both therefore hold the same textures, buffers and programs. One frame is recorded and played on each backend, so both draw exactly the same calls. `out/replay` gets both pictures, a map of the differences (8 times brighter) and `report.json`, which also compares every render target of the frame.

- `one` waits for the GPU after each frame. `batch` waits once every 8 frames and is closer to playing.
- `cpu` is JavaScript only. `process` is the processor time of Chromium's GPU process.
- Compare backends only inside one run. WebGL alone changed by more between two runs than the backends differ, so use the ratio of each run, and several runs.
- `--profile` shows how much later the frame ends because of each WebGPU pass. Passes overlap on Apple GPUs, so their own durations do not add up.
- `--dawn=disable_robustness` removes the bounds checks that Chrome adds to shaders. It explains a result, and no player can have it.

### Results on a MacBook M1, Chromium 161, 1280x720, 29 December 2026

| Scene | Mean difference | Pixels off by more than 8/255 |
|---|---|---|
| bairro à noite | 0.08% | 0.01% |
| avenida à noite | 0.12% | under 0.01% |
| praça de dia | 0.19% | 0.07% |
| praça na chuva | 0.47% | 0.26% |

Times are inconclusive on this machine, which was running other work. This is WebGPU time over WebGL in "bairro à noite", one value per browser launch:

| | Launches | Middle |
|---|---|---|
| `batch` | 1.10, 1.08, 1.13, 1.01, 1.07, 0.93 | 1.07 |
| `one` | 1.08, 1.10, 1.00, 1.13, 1.01, 1.10 | 1.09 |

Rounds inside one launch agree with each other and launches do not, so count launches, not rounds. No launch reached the 10% gain that gate A asks for. JavaScript took about 1.5 ms a frame against 0.3 ms in every launch.

These times came before the caches below.

### JavaScript of the WebGPU backend

`replay.mjs --cpu` showed that any change to one vertex array or texture threw away the cached state of all of them. Each now has its own version. `check-caches.mjs` plays the scripted session with and without the caches and fails if any draw differs. It needs no GPU.

```sh
node experiments/webgpu/check-caches.mjs
node experiments/webgpu/bench.mjs --launches=8                    # both backends, independent browser launches
node experiments/webgpu/bench.mjs --against=/tmp/old-backend.mjs  # also another version of replay/backend.mjs
```

Two sessions on a Mac mini M4, 12 pairs of launches in all, "bairro à noite", 29 December 2026:

| | Before | After |
|---|---|---|
| JavaScript a frame (WebGL uses about 0.15 ms) | 0.88 ms | 0.35 ms |
| WebGPU time over WebGL, `batch` | 0.93 (0.72 to 1.08) | 0.78 (0.68 to 1.07) |
| WebGPU time over WebGL, `one` | 1.05 (0.92 to 1.16) | 0.89 (0.78 to 1.06) |

- **The JavaScript result holds.** It fell in 12 of 12 pairs, to between 0.24 and 0.74 of what it was.
- **There is no verdict on frame time.** The machine was never quiet: other programs used 27% to 83% of the processor in the session that measured it, and not one pair counts by the limits set beforehand.
- The low ratios are not a gain to report. WebGL alone went from 4.6 to 8.2 ms between launches of the same code. In the least disturbed rounds the two were even: 4.58 ms for WebGL and 4.65 ms for WebGPU. A busy machine may simply slow WebGL more.
- The new backend against the old one gave 0.98 of the frame time (0.61 to 1.19), so the JavaScript saved does not show in the whole frame.

A verdict needs a machine reserved for about 15 minutes. This is the run that is still missing, with nothing else on the Mac:

```sh
git show d90db2032:experiments/webgpu/replay/backend.mjs > /tmp/old-backend.mjs   # the backend before the caches
node experiments/webgpu/build-wgsl.mjs --profile=desktop
node experiments/webgpu/bench.mjs --against=/tmp/old-backend.mjs --launches=8 --rounds=3
```

It stops after the first pair if the machine is busy, and gives a verdict only with 6 quiet pairs or more. Until a clean run shows a gain, WebGPU stays off and the game draws with WebGL 2.

### What the replay does not cover

- The phone path: multisampling, block compression and the doubled frame. The backend throws on their calls. WebGPU only has 1 or 4 samples, and phones use 2 today. [PHONES.md](PHONES.md) is the plan, and no phone has been tested.
- Texture compression on desktop, which the replay turns off on both sides. A match compresses, and `check-play.mjs` compares its memory.
- Choosing a backend, falling back and losing the device, which `check-play.mjs` covers. Firefox with a window, which it covers only when run by hand. Safari, which nothing covers.
- Stutter. One frame played over and over cannot show it, and a match can.
- `polygonOffset` units are rounded, because WebGPU only takes whole numbers (one call in the game uses 2.5).
