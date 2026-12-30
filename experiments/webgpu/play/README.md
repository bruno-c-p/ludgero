# Playing on WebGPU

```sh
pipeline/blood/compila.sh                                   # the game, as usual
node experiments/webgpu/build-wgsl.mjs --profile=desktop    # shaders and the list of pipelines
node experiments/webgpu/play.mjs                            # prints the address to open
```

The server hands out the game of this checkout with a changed copy of `ponte.js`. Production loads nothing from here and draws with WebGL 2.

## When WebGPU draws, and when it does not

`start.mjs` decides before touching the canvas, so a refusal opens WebGL 2 on the same page. It refuses, in this order:

1. `?render=webgl`, phones, touch screens, `?leve` and `?fraco`. They ask the GPU nothing and download no shader.
2. No WebGPU, no adapter, only a simulated GPU, no `rg11b10ufloat-renderable`, or a device request that fails.
3. A GPU that paints a test color wrong.
4. A failure earlier in this tab. `?render=webgpu` tries again.

After that, a lost device, a refused command or a shader without WGSL stops WebGPU. `ponte.js` then reloads through the recovery it already has for WebGL (`game/blood/recovery.js`), and the player comes back on WebGL 2 in the same place and room.

## How it is put together

| File | What it does |
|---|---|
| `../replay/backend.mjs` | the `gl_*` functions on WebGPU, shared with the replay |
| `start.mjs` | chooses the backend and connects it to `jogo.wasm` |
| `gl.mjs` | what `ponte.js` still asks of a WebGL context: photos and fences |
| `squeeze.mjs` | BC7, BC5 and RGB9E5 with the page's own shaders, read from its source |
| `recipes.mjs` | lists every pipeline of a match by playing a scripted session on a fake GPU |

Pipelines are built while the game opens, behind the loading cover. Until one arrives, meshes that need it are left out. Passes that are drawn once and kept never wait.

## Checks

```sh
node experiments/webgpu/check-play.mjs --compare            # a match on each backend, a lost device and every refusal
node experiments/webgpu/check-play.mjs --profile            # also what takes the time of the page and of the GPU
node experiments/webgpu/replay.mjs --route                  # the same drive on both at once, comparing pictures
```

A screen at 60 Hz hides which backend is faster. For that, use `bench.mjs` on a quiet machine.

## Results on a Mac mini M4, Chromium 161, 1280x720, 29 December 2026

One launch of each, with other work on the machine, so take the times as an order of size.

| | WebGL 2 | WebGPU |
|---|---|---|
| Opening | 3.0 s | 3.6 s |
| Frames of a 15 s drive at 60 Hz, p99 | 16.8 ms | 16.8 ms |
| Page thread a frame | 2.1 ms | 3.3 ms |
| of which `jogo.wasm` | 1.4 ms | 1.4 ms |
| GPU process | 1195 MB | 1653 MB |

- Along the route (walking, driving, night, rain), at worst 0.28% of the pixels are off by more than 8/255.
- The opening took 10.9 s in the run before, which waited for the pipelines, on a busier machine. In this one they were ready in 1.1 s and no draw had to wait, so the gain is not all from building them in parallel.
- The GPU spent 10 ms on a WebGPU frame, 3.7 of them on the scene. WebGL has no timer to compare with, and at 60 Hz the GPU may run at a lower clock.
- The game itself holds about 710 MB on WebGPU. Where the other 940 MB of the process go is not known.

## Known gaps

- Rooms were not tested here: `play.mjs` has no room server.
- Chromium's simulated GPU on headless Linux loses the device about 3 frames after a page draws on a WebGPU canvas. An empty page is enough (`probe-device.mjs`), and drawing on a texture is fine. So CI plays with `?offscreen`, which leaves out only the last copy to the canvas.
- Chromium on Apple GPUs is all that was tried. Safari, Firefox, Windows and phones were not.
