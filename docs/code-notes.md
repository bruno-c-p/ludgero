# Code notes

The code has no comments ([CONTRIBUTING.md](../CONTRIBUTING.md#no-comments)). This page has the constraints that a change can break without any test saying so. Add a line only for something the code, a name or a test cannot say.

## Browsers and GPUs

- **`tabelas.js`**: Mali GPUs refuse a constant table written inside a shader, because the browser removes the line with the default precision. Tables of `int` can stay; tables of `uint` cannot.
- **`ponte.js`, first vertex**: a `flat` value comes from the first vertex of the triangle. With the WebGL default, the last one, Safari copies the indices for every piece drawn, and that closed the page. `?pv=0` keeps the default, to compare.
- **`ponte.js`, building programs**: Firefox has no `KHR_parallel_shader_compile`, and asking about a program stops the page until every queued one is built. A fence after each program answers without stopping anything. The first image's programs are built before the city loads: both at once made some Windows computers lose the GPU.
- **`ponte.js`, first draw**: the GPU finishes a program only when it first draws. One program makes its debut per image while the menu covers the game.
- **`ponte.js`, night programs on Android**: they wait for nightfall. Preparing day and night together closed the page on a Galaxy with a Mali GPU.
- **`ponte.js`, helpers on phones**: only one, for data. Three that also decoded photos raised Safari's memory peak by 75 MB.
- **`ponte.js`, writing to a large buffer**: a direct write to a buffer in use can make the browser copy all of it, so data goes through a transfer buffer. WebGL copies indices only between index buffers. `?sem=passagem` writes directly, to measure.
- **`aparelho.js`**: an announced extension does not guarantee that the GPU can paint the format, so each one is tried and read back.
- **`junta.blood`**: a `discard` that never runs still stops Apple GPUs from skipping what a wall hides. Leave it out of programs that do not need it. One NaN or infinite point would stay in the accumulated image for good.
- **`folhas.blood`**: index 65535 is forbidden in 16-bit pages, because the GPU reads it as a cut.
- **`pele.blood`**: the vertex and fragment sides must declare `uOrm` with the same precision, or some GPUs refuse the program.
- **`pintor.blood`**: relief and roughness are four unrelated measures. Compressed together, each spoils the others.
- **`tela.js`**: opened from the Home Screen, the iPhone subtracts the top bar from `innerHeight`, so the screen size is used.
- **`som.js`**: iPhone Safari allows sound only when the finger leaves the screen. WebAssembly memory can move under a view, so what arrives is copied.
- **`index.html`**: the visit report is inline and first, so a visit that dies before any other script still counts.

## Engine

- **`oculto.blood`**: the vector fill does the operations of the scalar tail in the same order, without fused multiply-add, so both give the same bits.
- **`mundo.blood`**: `fast_min` and `fast_max` do not order NaN or negative zero. Use them only in hot code where neither can matter.
- **`aperto.blood`**: WebAssembly memory grows and never shrinks, so a large file is unpacked in pieces.
- **`atleta.blood`**: easing the slope itself would leave the feet behind the ground. Only what the slope does not explain, such as curbs and steps, is eased.
- **`fisica.blood`**: `rende` (tires hold less per kilo under load) is only for the player. Traffic drives below the limit and was tuned without it.
- **`vida.blood`**: vehicles draw random numbers from their own source, because the moment their models arrive must not change people or weather.
- **`jogo.blood`**: a body needs 0.1 s to settle into its first pose. With less it appears buried.
- **`rede.blood`**: whatever moves the player without crossing the way sets `jumped`, or the room refuses the jump.

## Server

- **`sala.js`**: the room uses the hibernation API, so what must survive lives in each connection's attachment or in the database. Cloudflare accepts attachments up to 16,384 bytes, and 2,048 under the old limit.
- **`sala.js`, alarm**: leaving the public list does not cancel an alarm already set, so the alarm repeats the removal if it failed.
- **`telemetry.js`**: JSON fields, error codes, SQL names, routes and `guarda` and `resumo` stay in Portuguese. The page, stored data, or an object running another version during a deploy depends on them. `Telemetria` is the name of the deployed class.
- **`ambiente.js`** in `servidor/src` exists because `tests/blood/ambiente.mjs` imports that name.
- **`wrangler.jsonc`**: only the paths in `run_worker_first` reach the code. The rest is static files, which are free. The free plan only has Durable Objects with SQLite.
- **`game/_headers`**: a year of cache is only for what `rede.js` checks by hash. The page, `.js` and `.css` stay out, because nobody checks them and an old one would stay on the device for a year.

## Pipeline

- **`embankments.py`**: `np.roll` wraps around the map.
- **`materials.py`**: planes are stored in grayscale, because WebP keeps color at half resolution.
- **`piper1.py`** runs in a process of its own: Piper and Kokoro cannot share one.
- **`vehicles.mjs`**: the braking and following distances of the game's own drivers were tuned with its feel numbers.

## Tests

- **`buzina.mjs`**: frames keep running while a key travels to the page. Without them a slow machine left the horn on after the release.
- **`arvores.mjs`**: it waits 180 frames before a photo, because the shadow of what stands still takes up to 130 to be redone.
- **`jogo_parede`** looks only every 2 m, so a probe is a short step with the point in the middle.
- **`base.mjs`** in `tests/propriedades`: the page clock stops during startup and jumps, because the real time picks the traffic light and the models on the street.
- **`abertura.mjs`**: the date stands still until the game is created, so every startup gets the same cars and files.
- **`cidade.mjs`**, `hideFromOfficers`: the patrol car is spawned beside the player on an emptied street, so the scene does not wait for one to drive by. An emptied street stops removing people marked to vanish, so a test in which officers board the car again keeps the street as it is.
- **`cidade.mjs`**, `shortestWalk`: the shortest way on foot, searched on a 0.5 m grid with the engine's own step (`jogo_walk`). A build from before `jogo_walk` falls back to `jogo_parede`, which lets a body through gaps it does not fit, so the way it finds is shorter.
- **`chase.test.mjs`**: an officer may walk half again the shortest way, because the engine plans on 0.6 m cells and keeps a body's width from the walls. The time allowed is that way at 2.5 m/s, and officers run at 6.3.
- **`accident.test.mjs`**: the limits are the waits in `accident.blood`: a tow truck is sent by 75 s, gives up after 120 s on the way, the next is sent 45 s later, and a queue drains within one 46 s signal cycle. A push from the scene's own ambulance, patrol car or tow truck is not counted as a ram.
- **`accident.test.mjs`**, horn and onlookers: a stuck driver sounds the horn with a chance of 0.25 a second, and a passer-by stops to look with a chance of 0.7. The test asks for one only when none at all would happen by chance less than once in a thousand runs.
- **`mass.test.mjs`**: the player stands beside the aisle. On the last point of the way in, a church-goer circles them and never arrives. The test follows people to the doorway and not through it.
- **`mass.test.mjs`**, before Mass: over 26 starts, 7 to 16 of a crowd of 12 went in before Mass and 1 to 9 in the afternoon, and the difference was never under 4.
- **`wet_traffic.test.mjs`**: drivers hold their speed to the square root of the grip, 85% on wet asphalt, and the test asks for half of that slowdown. Bumps in ten runs of 140 s vary by a quarter from one start to the next, so only twice as many as on a dry day counts as more.
- **`stuck.test.mjs`**, trucks: the three places share one limit. One jam of two trucks at one junction is 7% of the time of all three and 21% of its own.
