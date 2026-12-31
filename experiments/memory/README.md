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
