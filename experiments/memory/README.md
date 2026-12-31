# Memory over a long session

`long-session.mjs` plays the game of this checkout for many minutes as a weak Android phone would open it, and samples what the page holds. The game does not load anything from this folder.

```sh
pipeline/blood/compila.sh
node experiments/memory/long-session.mjs --minutes=15 --name=before
```

It needs macOS, because it reads the system's own memory ledger (`footprint`), and Playwright's Chromium, found the same way as in `experiments/webgpu`. Set `NODE_PATH` when Playwright is not in the global `npm` folder.

## What it opens

- A touch viewport of 780 by 360 at twice the density, with the user agent of Chrome on Android.
- The GPU name of a Mali-G57, so the game takes its weak phone path: short shaders, weight 4 meshes, `q=0` (Leve). `PLACA()` is printed first and must say `luz curta`.
- No BC texture formats, so textures are compressed to ASTC as on a phone.
- Sound on, because audio nodes and decoded sounds are part of what is measured.

The frames are drawn by the real GPU of the Mac, through Metal. Memory of the GPU process is therefore the Mac's, not a phone's.

## What it plays

A pilot inside the page asks the game for the route to each of ten stops around the city, one after the other, and follows it with the same keys a player has. It drives for 150 seconds, leaves the car, runs for 45 seconds, goes back to the car and repeats. When the car is stuck it reverses, and after four tries it moves the car 34 m along the route (`hops` in the JSON).

## What it samples

Every 30 seconds, after asking the page to collect garbage:

| Column | What it is |
| --- | --- |
| `tab`, `gpu` | the footprint of the page's process and of the GPU process, and their highest value in the 2 seconds between looks |
| `wasm`, `heap`, `buffers`, `blink`, `dom` | WebAssembly memory, JavaScript heap, ArrayBuffers, the browser's own objects, DOM nodes |
| `held` | bytes the page holds on the GPU, counted by `experiments/webgpu/play/ledger.mjs`: buffers, textures, compressed textures and render targets. `made` is everything uploaded so far |
| `Fr`, `Re`, `Te`, `Pr`, `Sh`, `Ve`, `Bu`, `Qu`, `Sy` | live WebGL objects: framebuffers, renderbuffers, textures, programs, shaders, vertex arrays, buffers, queries, syncs |
| `audio`, `dec` | audio nodes not yet collected, by kind, and decoded sound in memory out of all that was ever decoded |
| `veh`, `ppl`, `parts` | vehicles, people and loose car parts in the game |
| `waiting for` | files and photos the engine asked for and has not received yet. Nothing is printed when there are none |

Before the first sample it prints `start`: the highest footprint of the page's process from the moment the address is opened until Jogar (Play) is pressed, looked at twice a second, and what the page held when it was pressed, before any collection. Chrome counts ArrayBuffers inside its JavaScript heap figure, so `heap` and `array buffers` on that line are mostly the same bytes.

The end of the run prints the first and last value, the highest, and the slope per minute by least squares, leaving out the first two minutes. Everything is also written to `out/<name>.json`, with the memory of both processes by category.

## Options

| Option | What it does |
| --- | --- |
| `--minutes`, `--every` | length of the session and seconds between samples |
| `--query` | the page's query string, `q=0` by default. `q=-1` is Ultra Leve |
| `--throttle=14` | slows the page's thread that many times. On an M4, 14 gives 17 to 25 frames per second in the first minute and 35 to 59 after it, which is where the automatic quality and frame doubling work |
| `--telemetry` | leaves crash and visit telemetry on, as it is for players. The requests fail, because nothing answers at `/telemetria/` |
| `--no-collect` | does not ask for garbage collection before each sample, to see what the browser frees by itself |
| `--renderer` | the GPU name the game reads. An empty one leaves the Mac's |
| `--save`, `--name` | folder and name of the JSON |
| `--hour=22` | sets the time of day when the session starts |
| `--game` | the `game` folder to open, when it is not the one of this checkout. `node pipeline/blood/game_at.mjs <commit>` prints the folder of another commit |
| `--stops="2570,-2789;1335,-5202"` | the places to drive to, as `x,z` pairs, in place of the ten around the city |
| `--shots` | saves a picture of the screen with each sample, as `<name>-<seconds>.png` |
| `--stacks` | records which code made each texture and buffer. The JSON ends with `inventory`: every live texture with its format, size, layers and levels, and every buffer with its size. The names are those of the engine's functions only with a `jogo.wasm` built with `--symbols` |
| `--sampled` | marks each texture that a draw call sampled, as `used` in `inventory`. It slows the page, so do not read memory or frame rate from such a run |
| `--browser` | another `chrome-headless-shell` to run |

## Do not measure this with Playwright's page

The script starts Chromium itself and talks to it without turning on the Network domain of DevTools. With that domain on, which is what Playwright does for every page, the browser keeps the body of each response in the page's process. The game downloads map chunks as the player moves, so the page looked 100 MB heavier and seemed to grow 7 MB a minute. None of that memory exists for a player.

## What it found

On 694efbb9b, on an M4 with macOS 26.7 and Chromium 161, 15 minutes each. The ranges are from minute 2 to minute 15:

| | As fast as the Mac draws | `--throttle=14 --telemetry` |
| --- | --- | --- |
| frames per second | 60 | 35 to 59 |
| distance | 9.0 km, 1.0 km of it on foot | 8.4 km, 1.2 km of it on foot |
| page process | 261 to 272 MB, highest 282 | 278 to 266 MB, highest 320 |
| WebAssembly memory | 62.8 to 76.3 MB | 67.8 to 78.1 MB |
| JavaScript heap | 4.7 to 4.9 MB | 4.8 to 5.0 MB |
| DOM nodes | 1382 | 1381 |
| held on the GPU | 349 to 411 MB | 362 to 412 MB |
| of that, buffers | 133 to 195 MB | 150 to 202 MB |
| textures | 93, 208 MB | 93, 206 MB |
| audio nodes | 273 to 280 | 273 to 285 |
| decoded sound | 31.3 to 32.9 MB | 30 MB |
| errors, lost contexts | none | none |

Nothing grows without bound. By least squares the page process changes by -0.3 and -0.7 MB a minute.

- WebAssembly memory only goes up, in steps, as new neighborhoods load. A separate check with `?teste`, jumping to 60 places spread over 3.6 km, took it to 71.8 MB by the 44th place, and it stayed there.
- GPU buffers follow the neighborhood.
- With `--no-collect`, for 10 minutes, the page process moves between 255 and 306 MB.
- The heaviest moment is pressing Jogar. With `--no-collect` the page process is at 431 MB then, with 88 MB of ArrayBuffers and 93 MB of JavaScript heap left over from loading. The browser frees them within a minute.

## A weak phone, before and after it held less

On cf4a29c25 and on the branch that made a weak phone hold less, 15 minutes each as fast as the Mac draws, with the Mac at a load of 8 to 10. The ranges are from minute 2 to minute 15, with the mean in parentheses:

| | Before | After |
| --- | --- | --- |
| page process | 239 to 284 MB (256) | 243 to 305 MB (263) |
| held on the GPU | 372 to 412 MB (384) | 345 to 390 MB (360) |
| of that, textures | 208 MB | 193 MB |
| buffers | 155 to 196 MB (168) | 144 to 188 MB (158) |
| WebAssembly memory | 62.4 to 65.9 MB | 60.7 to 70.2 MB |
| decoded sound | 31.6 to 35.2 MB | 30.3 to 32.0 MB |
| page process when Jogar is pressed, the highest of the session | 415 MB | 368 MB |
| ArrayBuffers at that moment | 61 MB | 27 MB |
| frames per second | 58 to 62 | 58 to 62 |

The page process and WebAssembly memory did not change: the differences are the route and the moment of each sample. What changed is on the GPU and at the start.

The same ten places, reached by the test hooks and not by the clock, hold 353 to 404 MB on the GPU before and 329 to 380 MB after, 23 to 28 MB less at each one.

### Where the memory is

With `--stacks` and a `jogo.wasm` built with `--symbols`, three minutes into the session before the change:

| Textures, 208 MB | MB |
| --- | --- |
| photos that replace the startup copies (signs, ground, undergrowth, two body photos, license plates) | 31 |
| the two shadow maps, 1536 by 1536 with three layers | 27 |
| photos of trees, church, objects and the yard map | 25 |
| materials, 31 layers of 512 by 512 compressed and of 256 by 256 uncompressed | 21 |
| people, two stacks of 15 layers of 512 by 768 | 15 |
| relief and woods maps | 21 |
| three skies | 12 |
| leaves, five stacks of 1024 by 1024 | 13 |
| minimap, night lights, lamps, render targets and the rest | 43 |

| Buffers, 162 MB at that moment | MB |
| --- | --- |
| vehicles, 38 models | 39 |
| city blocks, street details and wires | 52 |
| pavement | 29 |
| trees, church and objects | 14 |
| ground | 9 |
| people, woods and the rest | 19 |

With `--sampled`, by day and at 22:00, every texture was sampled by some draw, apart from the dashboard of a car nobody drove and the sky of another hour. Nothing is loaded for nothing.

### Which photos could be smaller

The test hooks repaint a frame without time moving (`T.quadro(-1)`), so two pictures of it are equal to the last bit. Setting `TEXTURE_BASE_LEVEL` to 1 on one group of textures shows what that group looks like with half the side. At 1061 by 490, which is what a phone of 780 by 360 draws, over twelve views (the square, the church from 30 m and from its steps, beside a tree, among people, three streets, a hillside, two neighborhoods and the square at night):

| Group | Largest share of pixels that change by more than 8 of 255 | Kept or made smaller |
| --- | --- | --- |
| ground photo | 0.02% | smaller: the startup copy stays |
| trees, plants and objects, leaves apart | 0.00% away from the church | smaller: half the side |
| church | 0.72% on its steps, a softer grain in the stone floor | kept |
| people and the player's body | 0.03% | kept: the character screen zooms in |
| signs, license plates, undergrowth | 0.00% | kept: nobody stood right in front of one |
| materials | 2.3% | kept |
| leaves | 1.8% | kept |
| relief and woods maps | 2.6% | kept |
| yard map | 7.7% | kept |

Pictures of the same ten views on both commits differ as much between two runs of the first one as between the two commits (wind, pigeons, exposure), from 0.7 to 20 of 255 on average.

### What is left

- The page process is WebAssembly memory (61 to 70 MB), decoded sound (30 MB, a hundred sounds made at startup and kept as 32-bit samples) and what the browser keeps for both.
- After Jogar the page process is still 70 to 80 MB above where it settles a minute later, also with the helper turned off. It was not found where that is.
- The two shadow maps would take 15 MB less at 1024, which softens the shadow edges.
- People at half the side would take 11 MB less, and signs, plates and undergrowth 14 MB less. They need a look from up close first.
- The far mesh of a `bairro` block stays until 620 m on a weak phone, and beyond 350 m its houses are drawn as plain boxes.
- Meshes that go up through `sobe` (trees, church, people) keep 32-bit indices. Vehicles already use 16.

## A weak phone, second round

On the commit before this round and on the one after it, the same 15 minutes, with the Mac at a load of 9 to 18:

| | Before | After |
| --- | --- | --- |
| page process | 241 to 278 MB (255) | 240 to 282 MB (256) |
| held on the GPU | 338 to 381 MB (355) | 320 to 373 MB (342) |
| of that, textures | 196 MB | 180 MB |
| buffers | 134 to 178 MB (151) | 131 to 184 MB (153) |
| WebAssembly memory | 61.1 to 74.8 MB | 62.0 to 71.3 MB |
| sound | 31 MB, all of it built | 15.6 MB of samples and 7.5 to 18.7 MB built (12) |
| page process when Jogar is pressed | 381 MB | 347 MB, and 296 to 318 MB in three shorter sessions |
| page process right after, once the page has collected | 362 MB | 274 MB |

### Where the start went

A memory dump of the browser (`Tracing.requestMemoryDump`) at Jogar and a minute later showed 119 MB of ArrayBuffers at Jogar and 44 MB two minutes later, with only 4 MB of them in the page's own thread. Asking each worker (`Runtime.getHeapUsage`) named them: the worker that checks the hash of each downloaded file held 45 to 59 MB, a copy of every file it had hashed, until it collected by itself about 25 s after Jogar. The helper that unpacks files held 11 to 18 MB. The page cannot collect another thread, so each copy is now released where it is made. The hash worker holds nothing afterwards.

The same dump names what is still above the settled level in the first half minute: two pictures of the menu decoded for the screen (16 MB), its tiles (10 MB) and 8 MB the browser keeps to reuse. The browser lets them go by itself once the menu is hidden.

### Sound

Every one of the hundred sounds was built as a 32-bit `AudioBuffer` at Jogar. On a weak phone they stay as 16-bit samples, and a sound is built when something plays it. One that nothing used for 30 s is dropped, and a loop silent for 4 s lets go of its source.

- Against the 32-bit original, over all hundred sounds: the peak is the same to four places, the largest error in a sample is half a 16-bit step (1.5e-5), and the noise is 71 to 87 dB below the sound. The energy above 8 kHz and above 11 kHz is the same to a tenth of a dB where there is any.
- A lower sample rate was measured and left out: only wind, one bell and a cracking sound have nothing above 5.5 kHz, 1 MB in all.

### Measured and left out

- 16-bit indices for the meshes of trees, church and people: 0.9 MB. The large ones have more than 65535 points.
- Shadow maps of 1024: 15 MB less, and over ten views 0.2% to 4.7% of the pixels change by more than 8 of 255. The player's own shadow loses the shape of arms and legs, in the middle of the screen.
- People at half the side, 11 MB: the whole scene is drawn on the character screen with the same stack of people, so a sharper copy for that screen alone needs its own draw of the player. Not done.
- The far mesh of a `bairro` block between 350 m and 620 m: not done. The block's collision and its far detail come with that mesh.

## What the page process is made of

A memory dump of the browser (`Tracing.requestMemoryDump`, detailed) three minutes into a session as a weak phone, with the page process at 248 MB, and the same dump two minutes into a session with `?mudo`, which never loads the sound, at 159 MB:

| What | With sound | Without | Could it shrink |
| --- | --- | --- | --- |
| WebAssembly memory of the game | 64 MB | 58 MB | not from the page: it only grows, and what fills it was not looked at |
| ArrayBuffers | 34 to 42 MB | 9 MB | 16 MB are the 16-bit samples and 8 to 18 MB the sounds built at the moment. The other 9 MB are files on their way to the game |
| sound nodes, outside the samples (`malloc` 31 MB more, and 26 MB more in the browser's own vectors) | 57 MB | 0 | the largest piece nobody has touched. The game makes about 290 nodes at Jogar (165 gains, 45 filters, 40 panners, two reverbs, six engines) with some 680 parameters, and they are kept whether they sound or not. Not measured: how much of it a silent node costs |
| JavaScript heaps, page and workers | 17 MB | 10 MB | 7 MB are the sound's worklets |
| other `malloc` of the page: WebGL calls on their way, DOM, fonts | 32 MB | 32 MB | not looked at |
| the browser's own collected heap (DOM and WebGL objects) | 10 MB | 9 MB | no |
| shared with the GPU process: the buffers WebGL calls travel in, 16 MB each, two at three minutes and three at five | part of 21 MB | part of 21 MB | they are the browser's. Smaller uploads at a time might keep it at one |
| tiles and pictures of the page itself | 3 MB | 3 MB | no |

Decoded pictures are zero in steady state: the game's photos live on the GPU. Compiled code does not show as an entry of its own above 1.5 MB.

So sound is about 90 MB of the 250, and two thirds of that are the nodes and not the samples. Half of 250 is not within reach: without any sound at all the page is 159 MB. Making the voices when a sound needs one, and letting idle ones go, is where the next round should look, for up to 50 MB.

## A weak phone, third round: the reverbs

On the commit before this round and on the one after it, the same 15 minutes, with the Mac at a load of 6 to 15:

| | Before | After |
| --- | --- | --- |
| page process | 236 to 262 MB (253) | 194 to 225 MB (207) |
| held on the GPU | 323 to 364 MB (341) | 329 to 372 MB (344) |
| WebAssembly memory | 64.3 to 68.1 MB | 62.7 to 72.1 MB |
| page process when Jogar is pressed | 316 MB | 248 MB |
| page process right after, once collected | 285 MB | 224 MB |

### What a sound node costs

Each kind made in a page with nothing else, on the Android path, reading the page process before and after:

| Node | Cost |
| --- | --- |
| gain | nothing that can be read: 200 of them, connected, 0 MB |
| lowpass filter | 41 KB |
| panner, equal power, which is what Android uses | 10 KB |
| stereo panner | 10 KB |
| compressor, wave shaper | under 1 MB each |
| the engine worklet's module | 6 MB once |
| an engine worklet node | 0.85 MB |
| panner, HRTF, which is what computers use | 0.5 MB each, 49 MB for a hundred |
| convolution reverb | 10 MB for each second of its impulse response, with one channel or two: 4 MB for 0.3 s, 7 for 0.6, 13 for 1.3, 37 for 3.6 |

So the 57 MB were the two reverbs: 37 MB for the church and 13 MB for the street, each kept from Jogar on. Taking the response off a reverb (`buffer = null`) gives 33 of the 37 MB back, and putting it on takes 5 ms on this Mac.

- The church reverb is only heard indoors, so on every device its response is attached when the listener goes in and taken off 6 s after leaving. Rendered offline, the first 50 ms after attaching step by 0.03 at most, against 0.58 in the middle of the reverb, and there is silence before the response comes off.
- On a weak phone both responses stop where 40 dB of their energy is spent, with a fade of 2048 samples: 1.30 s to 0.68 s for the street and 3.60 s to 1.98 s for the church. Against the whole response: the energy is 0.001 dB lower, the peak and the energy above 0.5, 2 and 8 kHz are the same, the decay measured over the first 20 dB is 0.95 to 0.94 s and 2.86 to 2.84 s, and over 30 dB 0.98 to 0.91 s and 2.93 to 2.78 s.
- The page process is 193 MB standing in the square, 208 to 211 MB inside the church and 192 MB 12 s after leaving it.
- The output of the game itself, taken at the destination for 3 minutes of driving with the horn held 17 times: the peak is 0.47 before and 0.51 after, and no sample of 9 million reaches 0.999 in either.

Left as it is: the six engine nodes (5 MB, and one made late would cut the start of an engine), the filters and the panners (2 MB together).

### What fills WebAssembly memory

The runtime has no count of what it has allocated, so this is where the memory grew, by the engine function that was running, with a `jogo.wasm` built with `--symbols`. It says when the high mark was set, not what is alive:

| Running | MB |
| --- | --- |
| a file arriving and being kept (`jogo_chegou`) | 9.4 |
| the painter's tables and maps at `jogo_novo` | 8.6 |
| the world's ground mesh (`assenta_mundo`) | 6.6 |
| the woods mask (`put_mask`) | 6.0 |
| meshes of people, as they go to the GPU | 5.6 |
| trees, church and objects, mesh and photos | 7.9 |
| vehicles | 5.0, and 1.4 more while playing |
| pavement maps | 3.0 |
| files received and turned into blocks | 4.8, and 7.9 more while playing |

58 MB at Jogar and 68 MB after 5 minutes. The meshes of vehicles and of trees, church and objects are dropped once they are on the GPU: `poe_carro` and `poe_modelo` keep only the measures. The people's were not read. What would need a look with a count inside the runtime is what stays of the files that arrive whole (the world, the detail of the centre, the woods mask).

### The rest

- The buffers shared with the GPU process are 21 MB of the page with the default 8 MB of uploads in a startup step and with 1 MB (`?leva=1`): the same. In a page with nothing else, uploads of up to 1 MB a frame leave 1 MB, and one upload of 12 MB leaves 7 MB that do not come back.
- The dump gives fonts and caches under 2 MB (Skia 0.3, the script cache 1.7) and the DOM 7 MB. The other 32 MB of `malloc` have no name in it.

