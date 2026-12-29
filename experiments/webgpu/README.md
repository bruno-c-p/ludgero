# WebGPU experiment

Tooling to find out whether the game can draw with WebGPU. The game does not load anything from this folder, and WebGL 2 stays the only backend in production.

Shaders are still written once, as GLSL inside `blood/jogo`. WGSL is generated from them and is not committed.

## Build and check the shaders

```sh
cargo install naga-cli --version 31.0.1 --locked   # or point NAGA to the binary
node experiments/webgpu/build-wgsl.mjs             # writes out/shaders.json, about 10 s
node experiments/webgpu/check-browser.mjs          # compiles every shader and pipeline in Chromium
node --test experiments/webgpu/test/*.test.mjs
```

`uv` is needed because the headless session opens one photo with Pillow. `check-browser.mjs` needs Playwright, found the same way as in `tests/quadros`.

1. `shaders/capture.mjs` plays the scripted session of `provas/desenho/banca.mjs` with the real `jogo.wasm` in Node, and keeps every program the game asks for. It runs once per device profile: `desktop`, `phone` and `phone-weak`.
2. `shaders/vulkan.mjs` rewrites each program as the GLSL that naga reads, and describes its uniforms, textures and attributes. The conventions a backend has to follow are at the top of that file.
3. naga translates it to WGSL, `finishWgsl` fixes two things in the result, and naga validates it again.
4. `out/shaders.json` maps the hash of the exact GLSL that WebGL would compile to its WGSL modules and interface.

Any program that does not translate fails the build. Any GLSL that the rewriter does not know throws instead of guessing.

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

### What the replay does not cover

- The phone path: multisampling, block compression and the doubled frame. The backend throws on their calls. WebGPU only has 1 or 4 samples, and phones use 2 today.
- Texture compression on desktop, which the replay turns off on both sides, so memory was not compared.
- Choosing a backend, falling back, losing the device, Safari and Firefox.
- One frame played over and over. It says nothing about stutter when a new pipeline appears.
- `polygonOffset` units are rounded, because WebGPU only takes whole numbers (one call in the game uses 2.5).
