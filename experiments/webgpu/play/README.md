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

- Along the route (walking, driving, night, rain), at worst 0.28% of the pixels are off by more than 8/255.
- The opening took 10.9 s in the run before, which waited for the pipelines, on a busier machine. In this one they were ready in 1.1 s and no draw had to wait, so the gain is not all from building them in parallel.
- The GPU spent 10 ms on a WebGPU frame, 3.7 of them on the scene. WebGL has no timer to compare with, and at 60 Hz the GPU may run at a lower clock.

## Memory

`check-memory.mjs` reads the system's own ledger of the GPU process and counts what the page allocates, each backend in its own browser. The same moment of the same trip, on the avenue at night, Mac mini M4, 29 December 2026:

| MB | WebGL 2 | WebGPU, before | WebGPU, now |
|---|---|---|---|
| What the page holds | 697 | 708 | 710 |
| Chromium's own heap | 84 | 409 | 85 |
| Unnamed mappings | 18 | 95 | 97 |
| The whole process | 1139 | 1539 | 1232 |

- The two backends hold the same on the GPU. The difference was Chromium keeping the parsed form of every shader module that the page still held. `releaseModules()` lets go of them when the pipelines are ready.
- Four trips and eight changes of size move the total by less than 30 MB on either side.
- When the device is lost, the GPU part goes at once. The heap goes when the page reloads, and the process ends at 1199 MB on WebGL 2.
- About 90 MB remain, nearly all in mappings that the system does not name.
- The opening still peaks higher than WebGL 2, by 332 to 367 MB in three of four pairs and 576 MB in the other (`check-opening.mjs`, 30 December 2026, busy machine). The medians are 1564 MB against 1199 MB. Six seconds after opening they are 1157 MB against 1135 MB.
- Little of that is work the GPU has not finished: at most 48 MB of copies were ever waiting. Leaving photos for later while 32 MB of others waited did not lower the peak, so that limit is gone. About 250 MB of graphics memory stay with the process while nothing is waiting, and go in steps 2 to 5 s after the game opens. It looks like memory that was let go and is kept for reuse, which is not proven.
- Keeping the temporary textures of a photo for the next one of the same size made the peak worse, in four of four rounds: a median of 2084 MB against 1736 MB without it and 1190 MB on WebGL 2. The page itself held 197 MB more at its peak. That code is gone too. The peak without it went from 1534 to 1869 MB between openings of the same code, so small gains need many rounds.
- In that later run, on a busy machine, the process ended the trip at 1182 MB, against 1135 MB on WebGL 2.

## Browsers

| Browser | Result on macOS 26 |
|---|---|
| Chromium 161 and Chrome 159 | the whole check passes |
| Firefox 162, from Playwright, without a window | no WebGPU adapter. The match plays on WebGL 2 |
| Firefox 162, from Playwright, with a window | the whole check passes, but it opens in twice the time of WebGL 2, see below |
| Safari 27.2 | not tested: its remote automation is off on the test Mac |

Two players in a room, one on each backend, see each other, and the one on WebGPU comes back to the room on WebGL 2 after losing the device (`check-rooms.mjs`). On the M4, with the room limits of #424, a declared jump of 2 km was accepted from both. The player was back in 5 s, 0.0 m from where they were.

## Opening on Firefox, stage by stage

`check-phases.mjs`, Firefox 162 on a Mac mini M4, 30 December 2026. Three alternating pairs, each with 72 to 86% of the CPU idle before it started. Files came from the same machine. The numbers say nothing of Windows or of any other machine.

| Median, s | WebGL 2 | WebGPU |
|---|---|---|
| Downloading the game | 0.4 | 0.3 |
| Preparing the programs | 1.5 | - |
| Starting the game | 0.1 | 0.4 |
| Loading the city | 2.6 | 4.7 |
| Building the streets | 1.1 | 6.7 |
| Preparing the lights | 1.7 | 1.5 |
| **Until the game opens** | **7.4** | **14.0** |

- **WebGPU:** building the streets takes about 200 steps, and at most three may wait for the GPU. Firefox takes 86 ms to say that a step is done, against 5 ms on WebGL 2. Three steps every 86 ms add up to about 6 s, which is nearly the whole stage. The page itself is free meanwhile.
- **WebGL 2:** no single stage holds it back. Programs take about 3 of the 7.4 s, in two stages. Firefox has no `KHR_parallel_shader_compile`, so `ponte.js` waits for each of the 32 of the lights before it asks for the next. Loading the city takes 2.6 s, 1.0 of them inside the game.
- **Not a first visit:** every opening had a new Firefox profile, but macOS may have kept compiled programs from earlier runs. With shaders that no cache had seen, on the code of #436, WebGL 2 took 21 to 28 s until playable, nearly all of it building programs.
- **More programs at a time do not help Firefox.** On that code, three alternating rounds with 1, 2 and 3 together: medians of 23.3, 28.3 and 40.2 s until playable. The load of the machine varied, so take the times as a hint. In every round, though, 2 or 3 together stopped the page 33 to 73 times for 12 to 37 s in all, against 2 to 5 times and 4 to 5 s with one.
- **On a busy machine** the same openings took 19 to 57 s, and WebGL 2 was as slow as WebGPU. In one of them the lights reached the 15 s after which `ponte.js` stops waiting. None of the three quiet ones came near it.

## Known gaps

- Chromium's simulated GPU on headless Linux loses the device about 3 frames after a page draws on a WebGPU canvas. An empty page is enough (`probe-device.mjs`), and drawing on a texture is fine. So CI plays with `?offscreen`, which leaves out only the last copy to the canvas.
- Only Apple GPUs were tried. Windows, Linux with a real GPU and phones were not.
