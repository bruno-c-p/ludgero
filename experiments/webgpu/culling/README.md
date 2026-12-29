# GPU culling

An experiment that moves one step of the frame to the GPU: choosing which city meshes to draw. The game does not load anything from this folder. It keeps culling on the processor and drawing with WebGL 2.

It covers the meshes that `Folhas` draws in the main view: blocks, streets, walls, furniture and glass. Everything else stays as it is, which includes shadows, trees, vehicles, people, terrain and mirrors.

## Run it

You need what `pipeline/blood/compila.sh` needs (Blood 0.0.20 and LLVM 20), `uv`, and Playwright.

```sh
node experiments/webgpu/culling.mjs                       # checks and times, four places, eight directions each
node experiments/webgpu/culling.mjs --rounds=0 --place=1  # checks only, one place
node experiments/webgpu/culling.mjs --pictures            # also saves pictures of the page
node experiments/webgpu/culling.mjs --serve               # opens the page, in Portuguese, to look at the result
```

The command fails if the GPU loses anything. `out/culling/report.json` has every number.

## How it works

1. `build.mjs` compiles a copy of the engine with the files of `engine/` added. They only report what the engine knows.
2. `scene.mjs` plays that engine in Node, on the real map. For each view it saves every mesh range before any visibility test, the camera, the occlusion grid, and the answer of the engine's own `ve_caixa`, `faixa_de` and `Oculto.ve`.
3. `cull.wgsl` repeats those tests for every leaf (`Pedaco` in `malha.blood`). It then packs the visible ranges and copies their indices to one list, in the engine's order.
4. `draw.mjs` draws that list with four `drawIndexedIndirect` calls, one per group: walls, shop windows, the rest, and glass. The processor never reads anything back.

The processor still builds the occlusion grid, and sends it to the GPU in every frame (50 kB).

`openDevice` returns a reason instead of a device when WebGPU is missing, refuses, or is too small. The page then draws the processor's ranges with WebGL 2. Add `?webgl` to its address to see that path.

## What is checked

- **Same leaves.** The GPU may draw a leaf that the engine hides, never the opposite. Its tests lean 1 cm, or 0.01 of a grid cell, towards drawing, because GPUs round differently.
- **Same list.** The indirect draws and the index list are compared word by word with a list made in JavaScript.
- **Same picture.** The depth of every pixel with culling must be equal to the depth without it, with and without glass.
- **Same scene.** The game's own frame must draw everything that the reference draws, and nothing that the scene file does not have.
- **Culling happens.** The extra leaves must stay below 1% of all leaves in every view.

"Nothing lost" means nothing that the engine's tests accept. The game draws a little more than that, for two reasons that only save work on the processor:

- `Oculto.ainda_ve` tests a leaf that was visible only once every four frames.
- `marca` joins ranges that are close together and draws what lies between them. Some of those triangles are finer than the distance asks for, and they changed 63 pixels in the 32 views.

The path with the occlusion grid turned off (`jogo_sem_oculto`, a debug switch) is not covered.

## Results

29 December 2026, four places, 32 views. A downtown view has about 7,600 leaves, 27,000 ranges and 2.3 million triangles on the GPU before any test.

| | |
|---|---|
| Leaves lost | 0 |
| Wrong words in the GPU's lists | 0 |
| Pixels that culling changed | 0 |
| Extra leaves, all views together | about 100 |

Times are not here yet. The test machines were busy.

## Before this could go into the game

1. The WebGPU renderer has to exist. Culling on the GPU cannot help WebGL 2, which has no compute shaders or indirect draws.
2. Give the four index lists to the real materials. On phones the walls need one more split, because `paredes` uses a shorter material beyond 45 m.
3. Update the tables when a mesh arrives, leaves or moves to another page. Here they are built once.
4. Handle a lost device in the middle of a game. The page only reloads with WebGL 2.
5. Do the shadows. They draw the same meshes with other tests (`na_faixa`), and were not measured here.
